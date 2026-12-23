import type { JwtPayload } from "@/lib/jwt";
import { parseJwtPayload } from "@/lib/jwt";

const JWKS_TTL_MS = 60 * 60 * 1000;

interface AccessJwk {
  kid?: string;
  kty?: string;
  alg?: string;
  n?: string;
  e?: string;
}

interface JwksCache {
  fetchedAt: number;
  keys: AccessJwk[];
}

let jwksCache: JwksCache | null = null;

export interface VerifiedAccessIdentity {
  email: string;
  name: string;
  sub: string;
  expiresAt: number;
  token: string;
}

function accessConfig(): { issuer: string; audience: string; certsUrl: string } | null {
  const rawDomain = process.env.CF_ACCESS_TEAM_DOMAIN?.trim();
  const audience = process.env.CF_ACCESS_AUD?.trim();
  if (!rawDomain || !audience) return null;
  const host = rawDomain.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return {
    issuer: `https://${host}`,
    audience,
    certsUrl: `https://${host}/cdn-cgi/access/certs`,
  };
}

function decodeBase64Url(input: string): Uint8Array {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function parseJwtHeader(token: string): { alg?: string; kid?: string } | null {
  try {
    const part = token.split(".")[0];
    if (!part) return null;
    const json = new TextDecoder().decode(decodeBase64Url(part));
    return JSON.parse(json) as { alg?: string; kid?: string };
  } catch {
    return null;
  }
}

async function loadJwks(certsUrl: string): Promise<AccessJwk[]> {
  const now = Date.now();
  if (jwksCache && now - jwksCache.fetchedAt < JWKS_TTL_MS) {
    return jwksCache.keys;
  }
  const res = await fetch(certsUrl);
  if (!res.ok) throw new Error("Failed to fetch Access JWKS");
  const body = (await res.json()) as { keys?: AccessJwk[] };
  const keys = body.keys ?? [];
  jwksCache = { fetchedAt: now, keys };
  return keys;
}

function audienceMatches(aud: JwtPayload["aud"], expected: string): boolean {
  if (!aud) return false;
  if (Array.isArray(aud)) return aud.includes(expected);
  return aud === expected;
}

async function verifyRs256(token: string, jwk: AccessJwk): Promise<boolean> {
  if (!jwk.n || !jwk.e) return false;
  const [header, payload, signature] = token.split(".");
  if (!header || !payload || !signature) return false;
  const key = await crypto.subtle.importKey(
    "jwk",
    { kty: "RSA", n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const signatureBytes = decodeBase64Url(signature);
  const signatureBuffer = signatureBytes.buffer.slice(
    signatureBytes.byteOffset,
    signatureBytes.byteOffset + signatureBytes.byteLength,
  ) as ArrayBuffer;
  return crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    signatureBuffer,
    new TextEncoder().encode(`${header}.${payload}`),
  );
}

export async function verifyAccessJwt(
  token: string | null | undefined,
  options?: { keys?: AccessJwk[]; nowMs?: number; issuer?: string; audience?: string },
): Promise<VerifiedAccessIdentity | null> {
  if (!token) return null;
  const config = options?.issuer && options?.audience
    ? { issuer: options.issuer, audience: options.audience, certsUrl: "" }
    : accessConfig();
  if (!config) return null;

  const header = parseJwtHeader(token);
  const payload = parseJwtPayload(token);
  if (!header || header.alg !== "RS256" || !payload?.email) return null;

  const nowSec = Math.floor((options?.nowMs ?? Date.now()) / 1000);
  if (typeof payload.exp !== "number" || payload.exp <= nowSec) return null;
  if (payload.iss !== config.issuer) return null;
  if (!audienceMatches(payload.aud, config.audience)) return null;

  const keys = options?.keys ?? (config.certsUrl ? await loadJwks(config.certsUrl) : []);
  const candidates = header.kid ? keys.filter((k) => k.kid === header.kid) : keys;
  const toTry = candidates.length > 0 ? candidates : keys;
  for (const jwk of toTry) {
    if (await verifyRs256(token, jwk)) {
      return {
        email: payload.email,
        name: typeof payload.name === "string" && payload.name ? payload.name : payload.email.split("@")[0] || payload.email,
        sub: typeof payload.sub === "string" ? payload.sub : payload.email,
        expiresAt: payload.exp * 1000,
        token,
      };
    }
  }
  return null;
}

export function resetAccessJwksCache(): void {
  jwksCache = null;
}

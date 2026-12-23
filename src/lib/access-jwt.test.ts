import { describe, it, expect, beforeEach } from "vitest";
import { verifyAccessJwt, resetAccessJwksCache } from "./access-jwt";

function b64url(data: ArrayBuffer | string): string {
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function makeSignedJwt(payload: object, privateKey: CryptoKey, kid = "test-key"): Promise<string> {
    const header = b64url(JSON.stringify({ alg: "RS256", kid, typ: "JWT" }));
    const body = b64url(JSON.stringify(payload));
    const signature = await crypto.subtle.sign(
        "RSASSA-PKCS1-v1_5",
        privateKey,
        new TextEncoder().encode(`${header}.${body}`),
    );
    return `${header}.${body}.${b64url(signature)}`;
}

describe("verifyAccessJwt", () => {
    let publicJwk: JsonWebKey & { kid?: string; alg?: string };
    let privateKey: CryptoKey;
    const issuer = "https://team.cloudflareaccess.com";
    const audience = "test-aud";

    beforeEach(async () => {
        resetAccessJwksCache();
        const pair = await crypto.subtle.generateKey(
            { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
            true,
            ["sign", "verify"],
        );
        privateKey = pair.privateKey;
        publicJwk = await crypto.subtle.exportKey("jwk", pair.publicKey) as JsonWebKey & { kid?: string; alg?: string };
        publicJwk.kid = "test-key";
        publicJwk.alg = "RS256";
    });

    it("accepts a valid token", async () => {
        const token = await makeSignedJwt({
            email: "user@example.com",
            name: "User",
            sub: "sub-1",
            iss: issuer,
            aud: audience,
            exp: Math.floor(Date.now() / 1000) + 600,
        }, privateKey);

        const identity = await verifyAccessJwt(token, {
            keys: [publicJwk as never],
            issuer,
            audience,
        });
        expect(identity?.email).toBe("user@example.com");
        expect(identity?.name).toBe("User");
    });

    it("rejects expired tokens", async () => {
        const token = await makeSignedJwt({
            email: "user@example.com",
            iss: issuer,
            aud: audience,
            exp: Math.floor(Date.now() / 1000) - 10,
        }, privateKey);
        const identity = await verifyAccessJwt(token, {
            keys: [publicJwk as never],
            issuer,
            audience,
        });
        expect(identity).toBeNull();
    });

    it("rejects wrong audience", async () => {
        const token = await makeSignedJwt({
            email: "user@example.com",
            iss: issuer,
            aud: "other-aud",
            exp: Math.floor(Date.now() / 1000) + 600,
        }, privateKey);
        const identity = await verifyAccessJwt(token, {
            keys: [publicJwk as never],
            issuer,
            audience,
        });
        expect(identity).toBeNull();
    });

    it("rejects missing email", async () => {
        const token = await makeSignedJwt({
            iss: issuer,
            aud: audience,
            exp: Math.floor(Date.now() / 1000) + 600,
        }, privateKey);
        const identity = await verifyAccessJwt(token, {
            keys: [publicJwk as never],
            issuer,
            audience,
        });
        expect(identity).toBeNull();
    });
});

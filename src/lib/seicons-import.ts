export function seiconsFileKey(pack: string, name: string): string {
  return `${pack}/${name}.svg`;
}

export function seiconsSourceUrl(
  lib: string,
  pack: string,
  name: string,
  base = "https://files.seicons.huable.xyz",
): string {
  const root = base.replace(/\/$/, "");
  const encodedPack = pack.split("/").map(encodeURIComponent).join("/");
  return `${root}/icons/${encodeURIComponent(lib)}/${encodedPack}/${encodeURIComponent(name)}.svg`;
}

export function ownedFileResponse(
  data: Uint8Array,
  mimeType: string,
  filename: string,
  download: boolean,
) {
  const inline = !download && (mimeType.startsWith("image/") || mimeType.startsWith("text/"));
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": mimeType,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(filename)}`,
    },
  });
}

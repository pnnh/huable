export function redirectToSourceUrl(sourceUrl: string) {
  return Response.redirect(sourceUrl, 302);
}

export function ownedFileResponse(
  data: Uint8Array,
  mimeType: string,
  filename: string,
  download: boolean,
) {
  const svg = mimeType === "image/svg+xml" || filename.toLowerCase().endsWith(".svg");
  const inline = !download && !svg && (mimeType.startsWith("image/") || mimeType.startsWith("text/"));
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": mimeType,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

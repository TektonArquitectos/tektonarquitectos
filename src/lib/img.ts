/**
 * Imágenes que Next puede redimensionar y comprimir (AVIF/WebP al tamaño de pantalla):
 * las del propio sitio y las subidas desde /admin a Vercel Blob.
 * Las demás (URLs externas pegadas a mano) se muestran tal cual.
 */
export function optimizable(src?: string): boolean {
  if (!src) return false;
  return src.startsWith("/") || /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(src);
}

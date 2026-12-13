/**
 * Dirección pública del sitio. Es la que Google recibe en las URL canónicas,
 * el sitemap, robots.txt y los datos estructurados.
 *
 * El dominio de producción en Vercel es tektonarquitectos.com.mx. Si algún día
 * cambia, se puede fijar NEXT_PUBLIC_SITE_URL sin tocar el código.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://tektonarquitectos.com.mx").replace(/\/+$/, "");

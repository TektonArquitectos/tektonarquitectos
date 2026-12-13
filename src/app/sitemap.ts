import { MetadataRoute } from "next";
import { getPublicProjects } from "@/lib/projects";
import { SITE_URL } from "@/lib/sitio";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;
  const now = new Date();
  const fijas: MetadataRoute.Sitemap = [
    { url: base,                    lastModified: now, changeFrequency: "weekly",  priority: 1.0 },
    { url: `${base}/proyectos`,     lastModified: now, changeFrequency: "weekly",  priority: 0.9 },
    { url: `${base}/servicios`,     lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/contacto`,      lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/nosotros`,      lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/precotizador`,  lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/blog`,          lastModified: now, changeFrequency: "weekly",  priority: 0.6 },
    { url: `${base}/aviso-privacidad`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/terminos`,      lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
  // Solo fichas publicadas (canónicas). Los filtros del índice no generan URLs propias.
  const fichas = (await getPublicProjects()).map((p) => ({
    url: `${base}/proyectos/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [...fijas, ...fichas];
}

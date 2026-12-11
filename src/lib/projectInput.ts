import { ProjectInput } from "@/lib/projects";
import { ALCANCES, ESTADOS_PROYECTO, PERFILES, TIPOS_IMAGEN } from "@/lib/taxonomia";

/** Limpia lo que envía el formulario del administrador antes de guardarlo. */
export function leerProyecto(data: any): ProjectInput {
  const s = (v: unknown, max = 4000) => (typeof v === "string" ? v.slice(0, max) : "");
  const lista = (v: unknown, validos: readonly { id: string }[]) =>
    Array.isArray(v) ? v.filter((x) => validos.some((o) => o.id === x)) : [];
  const kinds: Record<string, string> = {};
  if (data.image_kinds && typeof data.image_kinds === "object") {
    for (const [url, k] of Object.entries(data.image_kinds)) {
      if (TIPOS_IMAGEN.some((t) => t.id === k) && (data.images ?? []).includes(url)) kinds[url] = k as string;
    }
  }
  return {
    title: s(data.title, 200),
    description: s(data.description),
    images: Array.isArray(data.images) ? data.images.filter((x: unknown) => typeof x === "string") : [],
    location: s(data.location, 200),
    area: s(data.area, 60),
    year: s(data.year, 60),
    category: s(data.category, 40) || "residencial",
    badge: s(data.badge, 60),
    status: ESTADOS_PROYECTO.some((e) => e.id === data.status) ? data.status : "publicado",
    featured: data.featured === true,
    profiles: lista(data.profiles, PERFILES),
    scope: lista(data.scope, ALCANCES),
    phase: s(data.phase, 40),
    need: s(data.need),
    decision: s(data.decision),
    result: s(data.result),
    partners: s(data.partners, 1000),
    image_kinds: kinds,
  };
}

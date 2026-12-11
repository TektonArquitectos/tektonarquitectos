import type { DbProject } from "@/lib/projects";
import type { ProyectoIndice } from "@/app/proyectos/PageClient";
import { tipoImagen } from "@/lib/taxonomia";

/** Reduce un proyecto a lo que necesita su tarjeta en el índice. */
export function aIndice(p: DbProject): ProyectoIndice {
  return {
    id: p.id, slug: p.slug, title: p.title, description: p.description, need: p.need,
    image: p.images[0] ?? "", imageKind: p.images[0] ? tipoImagen(p.images[0], p.image_kinds) : "sin-clasificar",
    location: p.location, year: p.year, category: p.category, profiles: p.profiles, scope: p.scope, featured: p.featured,
  };
}

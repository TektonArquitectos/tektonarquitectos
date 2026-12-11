// ─────────────────────────────────────────────────────────────
// Taxonomía compartida entre Proyectos, Servicios, precotizador
// y la bandeja de solicitudes. Un solo lugar para nombres y CTAs.
// ─────────────────────────────────────────────────────────────

/** Tipo de proyecto: describe la obra. */
export const CATEGORIAS = [
  { id: "residencial", label: "Residencial" },
  { id: "comercial", label: "Comercial" },
  { id: "industrial", label: "Industrial" },
  { id: "obra-publica", label: "Obra pública" },
  { id: "otros", label: "Otros" },
] as const;

/** Perfil del cliente: describe a quién le sirve el caso. Un caso puede tener varios. */
export const PERFILES = [
  { id: "residencial", label: "Familias y vivienda", cta: "Revisar mi terreno o vivienda", tipoPrecot: "residencial" },
  { id: "comercial", label: "Comercios y negocios", cta: "Revisar mi local y fecha de apertura", tipoPrecot: "comercial" },
  { id: "industrial", label: "Industria", cta: "Solicitar una revisión técnica", tipoPrecot: "industrial" },
  { id: "institucional", label: "Instituciones y gobierno", cta: "Revisar los requerimientos del proyecto", tipoPrecot: "obra-publica" },
  { id: "inversionista", label: "Inversionistas", cta: "Evaluar mi predio", tipoPrecot: "desarrollo" },
] as const;

/** Qué parte del proyecto hizo Tekton. */
export const ALCANCES = [
  { id: "diseno", label: "Diseño arquitectónico" },
  { id: "ingenieria", label: "Ingeniería" },
  { id: "supervision", label: "Supervisión" },
  { id: "ejecucion", label: "Construcción" },
  { id: "colaboracion", label: "Colaboración con aliados" },
] as const;

export const FASES = [
  { id: "", label: "Sin indicar" },
  { id: "anteproyecto", label: "Anteproyecto" },
  { id: "proyecto-ejecutivo", label: "Proyecto ejecutivo" },
  { id: "en-obra", label: "En obra" },
  { id: "entregado", label: "Entregado" },
] as const;

/** Tipo de cada imagen. Se muestra como etiqueta visible en la web. */
export const TIPOS_IMAGEN = [
  { id: "sin-clasificar", label: "Imagen ilustrativa", interno: "Pendiente de clasificar" },
  { id: "obra", label: "Fotografía de obra", interno: "Fotografía de obra" },
  { id: "entrega", label: "Fotografía de entrega", interno: "Fotografía de entrega" },
  { id: "render", label: "Render de diseño", interno: "Render de diseño" },
  { id: "ia", label: "Visualización conceptual generada con IA", interno: "Visualización generada con IA" },
  { id: "plano", label: "Plano", interno: "Plano" },
  { id: "documento", label: "Documento", interno: "Documento" },
] as const;

export const ESTADOS_PROYECTO = [
  { id: "borrador", label: "Borrador" },
  { id: "en-revision", label: "En revisión" },
  { id: "publicado", label: "Publicado" },
  { id: "retirado", label: "Retirado" },
] as const;

/** Flujo comercial de una solicitud, de la consulta a la posventa. */
export const ESTADOS_LEAD = [
  { id: "recibida", label: "Consulta recibida", activo: true },
  { id: "contactada", label: "Contacto establecido", activo: true },
  { id: "calificada", label: "Calificación", activo: true },
  { id: "diagnostico", label: "Diagnóstico", activo: true },
  { id: "viabilidad", label: "Viabilidad interna", activo: true },
  { id: "propuesta", label: "Propuesta presentada", activo: true },
  { id: "decision", label: "Decisión del cliente", activo: true },
  { id: "contratada", label: "Contratación", activo: true },
  { id: "posventa", label: "Entrega y posventa", activo: true },
  { id: "pausa", label: "En pausa", activo: false },
  { id: "perdida", label: "Perdida", activo: false },
  { id: "descartada", label: "Descartada", activo: false },
] as const;

export const TIPOS_EVENTO_LEAD = [
  { id: "nota", label: "Nota" },
  { id: "llamada", label: "Llamada" },
  { id: "mensaje", label: "Mensaje" },
  { id: "cita", label: "Cita" },
  { id: "visita", label: "Visita" },
  { id: "anticipo", label: "Anticipo recibido" },
  { id: "contrato", label: "Contrato firmado" },
  { id: "arranque", label: "Arranque autorizado" },
] as const;

export type ImageKind = (typeof TIPOS_IMAGEN)[number]["id"];

export function labelDe<T extends readonly { id: string; label: string }[]>(lista: T, id: string): string {
  return lista.find((x) => x.id === id)?.label ?? id;
}

/** Tipo por defecto de una imagen cuando nadie la ha clasificado todavía. */
export function tipoImagen(url: string, kinds?: Record<string, string> | null): ImageKind {
  const k = kinds?.[url];
  if (k && TIPOS_IMAGEN.some((t) => t.id === k)) return k as ImageKind;
  // Los renders hiperrealistas del catálogo (archivos ia-NN) se generaron con IA.
  if (/\/ia-\d+\.\w+$/.test(url)) return "ia";
  return "sin-clasificar";
}

/** Perfiles sugeridos a partir del tipo de proyecto, mientras no se capturen a mano. */
export function perfilesDe(category: string, profiles?: string[] | null): string[] {
  if (profiles && profiles.length) return profiles;
  const map: Record<string, string> = {
    residencial: "residencial", comercial: "comercial", industrial: "industrial", "obra-publica": "institucional",
  };
  return map[category] ? [map[category]] : [];
}

export function slugify(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "proyecto";
}

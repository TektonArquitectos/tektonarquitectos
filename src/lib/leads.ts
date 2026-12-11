import { ensureSchema, sql } from "@/lib/db";
import { ESTADOS_LEAD } from "@/lib/taxonomia";

// ─────────────────────────────────────────────────────────────
// Solicitudes (oportunidades) y su historia.
// Una solicitud se guarda ANTES de mostrar éxito al visitante. El
// identificador de envío (submission_id) evita duplicados por doble clic
// o reintento, sin fusionar dos proyectos distintos de la misma persona.
// ─────────────────────────────────────────────────────────────

export interface LeadInput {
  submission_id: string;
  nombre: string;
  contacto: string;
  necesidad?: string;
  perfil?: string;
  categoria?: string;
  project_id?: string | null;
  project_title?: string;
  servicio?: string;
  formulario?: string;
  pagina?: string;
  aliado?: string;
  primer_origen?: Record<string, string>;
  ultimo_origen?: Record<string, string>;
  detalles?: Record<string, unknown>;
  acepta_marketing?: boolean;
}

export interface Lead extends Required<Omit<LeadInput, "project_id">> {
  id: number;
  project_id: string | null;
  status: string;
  responsable: string;
  siguiente_accion: string;
  vence: string;
  motivo: string;
  reactivar: string;
  monto_contratado: number | null;
  monto_cobrado: number | null;
  created_at: string;
  updated_at: string;
}

export interface LeadEvent {
  id: number;
  lead_id: number;
  tipo: string;
  texto: string;
  autor: string;
  created_at: string;
}

function rowToLead(r: any): Lead {
  return {
    ...r,
    monto_contratado: r.monto_contratado == null ? null : Number(r.monto_contratado),
    monto_cobrado: r.monto_cobrado == null ? null : Number(r.monto_cobrado),
  } as Lead;
}

// ── Reglas de asignación ───────────────────────────────────────
/** perfil → correo del responsable. La clave "*" aplica a todo lo demás. */
export type ReglasAsignacion = Record<string, string>;

export async function getReglasAsignacion(): Promise<ReglasAsignacion> {
  await ensureSchema();
  const { rows } = await sql`SELECT value FROM settings WHERE key = 'reglas_asignacion';`;
  return (rows[0]?.value as ReglasAsignacion) ?? {};
}

export async function setReglasAsignacion(reglas: ReglasAsignacion, autor: string) {
  await ensureSchema();
  await sql`
    INSERT INTO settings (key, value, updated_by, updated_at)
    VALUES ('reglas_asignacion', ${JSON.stringify(reglas)}::jsonb, ${autor}, now())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = now();
  `;
}

// ── Alta pública ───────────────────────────────────────────────
/** Guarda la solicitud. Si el mismo envío llega dos veces, devuelve la existente. */
export async function crearLead(input: LeadInput): Promise<{ id: number; duplicado: boolean }> {
  await ensureSchema();
  const reglas = await getReglasAsignacion();
  const responsable = (input.perfil && reglas[input.perfil]) || reglas["*"] || "";

  const { rows } = await sql`
    INSERT INTO leads (submission_id, nombre, contacto, necesidad, perfil, categoria, project_id, project_title,
      servicio, formulario, pagina, aliado, primer_origen, ultimo_origen, detalles, acepta_marketing, responsable,
      siguiente_accion)
    VALUES (${input.submission_id}, ${input.nombre}, ${input.contacto}, ${input.necesidad ?? ""}, ${input.perfil ?? ""},
      ${input.categoria ?? ""}, ${input.project_id ?? null}, ${input.project_title ?? ""}, ${input.servicio ?? ""},
      ${input.formulario ?? ""}, ${input.pagina ?? ""}, ${input.aliado ?? ""},
      ${JSON.stringify(input.primer_origen ?? {})}::jsonb, ${JSON.stringify(input.ultimo_origen ?? {})}::jsonb,
      ${JSON.stringify(input.detalles ?? {})}::jsonb, ${input.acepta_marketing ?? false}, ${responsable},
      'Primer contacto con el cliente')
    ON CONFLICT (submission_id) DO NOTHING
    RETURNING id;
  `;
  if (rows[0]) {
    const id = rows[0].id as number;
    await sql`
      INSERT INTO lead_events (lead_id, tipo, texto, autor)
      VALUES (${id}, 'estado', ${responsable ? `Consulta recibida y asignada a ${responsable}` : "Consulta recibida · pendiente de asignar"}, 'sitio web');
    `;
    return { id, duplicado: false };
  }
  const { rows: existente } = await sql`SELECT id FROM leads WHERE submission_id = ${input.submission_id};`;
  return { id: existente[0]?.id as number, duplicado: true };
}

// ── Administración ─────────────────────────────────────────────
export async function listarLeads(): Promise<Lead[]> {
  await ensureSchema();
  const { rows } = await sql`SELECT * FROM leads ORDER BY created_at DESC LIMIT 500;`;
  return rows.map(rowToLead);
}

export async function obtenerLead(id: number): Promise<{ lead: Lead; eventos: LeadEvent[] } | null> {
  await ensureSchema();
  const { rows } = await sql`SELECT * FROM leads WHERE id = ${id};`;
  if (!rows[0]) return null;
  const { rows: ev } = await sql`SELECT * FROM lead_events WHERE lead_id = ${id} ORDER BY created_at DESC;`;
  return { lead: rowToLead(rows[0]), eventos: ev as LeadEvent[] };
}

export interface LeadCambios {
  status?: string;
  responsable?: string;
  siguiente_accion?: string;
  vence?: string;
  motivo?: string;
  reactivar?: string;
  monto_contratado?: number | null;
  monto_cobrado?: number | null;
  perfil?: string;
}

const etiquetaEstado = (id: string) => ESTADOS_LEAD.find((e) => e.id === id)?.label ?? id;

/** Aplica cambios y deja constancia en el historial de quién cambió qué. */
export async function actualizarLead(id: number, cambios: LeadCambios, autor: string) {
  const actual = await obtenerLead(id);
  if (!actual) throw new Error("No existe la solicitud.");
  const l = actual.lead;
  const n = { ...l, ...cambios };

  await sql`
    UPDATE leads SET
      status = ${n.status}, responsable = ${n.responsable}, siguiente_accion = ${n.siguiente_accion},
      vence = ${n.vence}, motivo = ${n.motivo}, reactivar = ${n.reactivar},
      monto_contratado = ${n.monto_contratado}, monto_cobrado = ${n.monto_cobrado}, perfil = ${n.perfil},
      updated_at = now()
    WHERE id = ${id};
  `;

  const registros: string[] = [];
  if (cambios.status !== undefined && cambios.status !== l.status)
    registros.push(`Estado: ${etiquetaEstado(l.status)} → ${etiquetaEstado(cambios.status)}${n.motivo ? ` (motivo: ${n.motivo})` : ""}`);
  if (cambios.responsable !== undefined && cambios.responsable !== l.responsable)
    registros.push(`Responsable: ${cambios.responsable || "sin asignar"}`);
  if (cambios.siguiente_accion !== undefined && (cambios.siguiente_accion !== l.siguiente_accion || cambios.vence !== l.vence))
    registros.push(`Siguiente paso: ${n.siguiente_accion || "—"}${n.vence ? ` para el ${n.vence}` : ""}`);
  if (cambios.monto_contratado !== undefined && cambios.monto_contratado !== l.monto_contratado)
    registros.push(`Importe contratado: ${cambios.monto_contratado ?? "—"}`);
  if (cambios.monto_cobrado !== undefined && cambios.monto_cobrado !== l.monto_cobrado)
    registros.push(`Importe cobrado: ${cambios.monto_cobrado ?? "—"}`);

  for (const texto of registros) {
    await sql`INSERT INTO lead_events (lead_id, tipo, texto, autor) VALUES (${id}, 'estado', ${texto}, ${autor});`;
  }
}

export async function agregarEvento(id: number, tipo: string, texto: string, autor: string) {
  await ensureSchema();
  await sql`INSERT INTO lead_events (lead_id, tipo, texto, autor) VALUES (${id}, ${tipo}, ${texto}, ${autor});`;
  await sql`UPDATE leads SET updated_at = now() WHERE id = ${id};`;
}

export async function eliminarLead(id: number) {
  await ensureSchema();
  await sql`DELETE FROM leads WHERE id = ${id};`;
}

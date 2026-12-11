import { NextRequest, NextResponse } from "next/server";
import { crearLead } from "@/lib/leads";
import { getProjectById } from "@/lib/projects";

export const dynamic = "force-dynamic";

const txt = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const origen = (v: unknown): Record<string, string> => {
  if (!v || typeof v !== "object") return {};
  const out: Record<string, string> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>).slice(0, 15)) {
    if (typeof val === "string") out[k.slice(0, 40)] = val.slice(0, 300);
  }
  return out;
};

/**
 * Guarda una solicitud de contacto o diagnóstico. Responde ok SOLO cuando ya
 * quedó en la base de datos; repetir el mismo envío no crea otra solicitud.
 */
export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  // Campo trampa para bots: las personas no lo ven ni lo llenan.
  if (txt(body.empresa_web, 100)) return NextResponse.json({ ok: true, id: 0 });

  const submission_id = txt(body.submission_id, 64);
  const nombre = txt(body.nombre, 80);
  const contacto = txt(body.contacto, 120);
  if (!submission_id || !nombre || !contacto) {
    return NextResponse.json({ error: "Escribe tu nombre y un teléfono o correo para contactarte." }, { status: 400 });
  }

  let project_id: string | null = txt(body.project_id, 60) || null;
  let project_title = "";
  if (project_id) {
    const p = await getProjectById(project_id);
    if (p) project_title = p.title;
    else project_id = null;
  }

  const ultimo = origen(body.ultimo_origen);
  const primero = origen(body.primer_origen);

  try {
    const { id, duplicado } = await crearLead({
      submission_id,
      nombre,
      contacto,
      necesidad: txt(body.necesidad, 2000),
      perfil: txt(body.perfil, 40),
      categoria: txt(body.categoria, 40),
      project_id,
      project_title,
      servicio: txt(body.servicio, 120),
      formulario: txt(body.formulario, 40),
      pagina: txt(body.pagina, 300),
      aliado: txt(body.aliado, 80) || ultimo.ref || primero.ref || "",
      primer_origen: primero,
      ultimo_origen: ultimo,
      detalles: body.detalles && typeof body.detalles === "object" ? origen(body.detalles) : {},
      acepta_marketing: body.acepta_marketing === true,
    });
    return NextResponse.json({ ok: true, id, duplicado }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Lead error:", err);
    return NextResponse.json(
      { error: "No pudimos guardar tu solicitud. Tus datos siguen en pantalla: intenta de nuevo o escríbenos por WhatsApp." },
      { status: 500 }
    );
  }
}

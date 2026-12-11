import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { obtenerLead, actualizarLead, eliminarLead, LeadCambios } from "@/lib/leads";
import { ESTADOS_LEAD } from "@/lib/taxonomia";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const data = await obtenerLead(Number(params.id));
  if (!data) return NextResponse.json({ error: "No existe la solicitud." }, { status: 404 });
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  try {
    const b = await req.json();
    const c: LeadCambios = {};
    const s = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : undefined);
    const num = (v: unknown) => (v === null || v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : undefined);
    if (b.status !== undefined) {
      if (!ESTADOS_LEAD.some((e) => e.id === b.status)) return NextResponse.json({ error: "Estado no válido." }, { status: 400 });
      c.status = b.status;
    }
    for (const k of ["responsable", "siguiente_accion", "vence", "motivo", "reactivar", "perfil"] as const) {
      const v = s(b[k]);
      if (v !== undefined) c[k] = v;
    }
    for (const k of ["monto_contratado", "monto_cobrado"] as const) {
      if (b[k] !== undefined) {
        const v = num(b[k]);
        if (v === undefined) return NextResponse.json({ error: "Importe no válido." }, { status: 400 });
        c[k] = v;
      }
    }
    if (["pausa", "perdida", "descartada"].includes(c.status ?? "") && !(c.motivo ?? "").trim()) {
      return NextResponse.json({ error: "Indica el motivo para pausar, perder o descartar la oportunidad." }, { status: 400 });
    }
    await actualizarLead(Number(params.id), c, admin);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Lead update error:", err);
    return NextResponse.json({ error: "No se pudo actualizar la solicitud." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  await eliminarLead(Number(params.id));
  return NextResponse.json({ ok: true });
}

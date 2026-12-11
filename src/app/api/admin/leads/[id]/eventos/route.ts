import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { agregarEvento } from "@/lib/leads";
import { TIPOS_EVENTO_LEAD } from "@/lib/taxonomia";

export const dynamic = "force-dynamic";

/** Registra una llamada, cita, visita, nota, mensaje, contrato, anticipo o arranque. */
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  try {
    const { tipo, texto } = await req.json();
    if (!TIPOS_EVENTO_LEAD.some((t) => t.id === tipo)) return NextResponse.json({ error: "Tipo no válido." }, { status: 400 });
    if (!String(texto ?? "").trim()) return NextResponse.json({ error: "Escribe qué pasó." }, { status: 400 });
    await agregarEvento(Number(params.id), tipo, String(texto).trim().slice(0, 2000), admin);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Lead event error:", err);
    return NextResponse.json({ error: "No se pudo registrar." }, { status: 500 });
  }
}

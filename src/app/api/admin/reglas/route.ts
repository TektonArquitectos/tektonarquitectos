import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getReglasAsignacion, setReglasAsignacion } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  return NextResponse.json({ reglas: await getReglasAsignacion() });
}

export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const { reglas } = await req.json();
  const limpias: Record<string, string> = {};
  for (const [k, v] of Object.entries(reglas ?? {})) if (typeof v === "string" && v.trim()) limpias[k.slice(0, 40)] = v.trim().slice(0, 120);
  await setReglasAsignacion(limpias, admin);
  return NextResponse.json({ ok: true });
}

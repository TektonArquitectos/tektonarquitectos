import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listarLeads } from "@/lib/leads";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  try {
    return NextResponse.json({ leads: await listarLeads() }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Leads list error:", err);
    return NextResponse.json({ error: "No se pudieron cargar las solicitudes." }, { status: 500 });
  }
}

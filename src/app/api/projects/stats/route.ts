import { NextResponse } from "next/server";
import { getAllProjectStats } from "@/lib/projects";

export const dynamic = "force-dynamic";

/** Contadores de todos los proyectos, sin caché (la lista de proyectos sí se guarda en la CDN). */
export async function GET() {
  try {
    const stats = await getAllProjectStats();
    return NextResponse.json({ stats }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  } catch (err) {
    console.error("Stats error:", err);
    return NextResponse.json({ stats: {} }, { headers: { "Cache-Control": "no-store, max-age=0" } });
  }
}

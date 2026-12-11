import { NextRequest, NextResponse } from "next/server";
import { getProjectStats } from "@/lib/projects";

export const dynamic = "force-dynamic";

const SIN_CACHE = { "Cache-Control": "no-store, max-age=0" };

/** Likes, comentarios y compartidos de un proyecto, siempre al día (sin caché). */
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const visitorId = req.nextUrl.searchParams.get("visitorId") ?? undefined;
    const stats = await getProjectStats(params.id, visitorId);
    return NextResponse.json(stats, { headers: SIN_CACHE });
  } catch (err) {
    console.error("Stats error:", err);
    return NextResponse.json({ error: "No se pudieron leer los contadores." }, { status: 500, headers: SIN_CACHE });
  }
}

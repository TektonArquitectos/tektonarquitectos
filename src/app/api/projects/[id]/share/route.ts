import { NextRequest, NextResponse } from "next/server";
import { addShare } from "@/lib/projects";

export const dynamic = "force-dynamic";

/** Suma una vez «compartido» al proyecto y devuelve el total. */
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const shares = await addShare(params.id);
    return NextResponse.json({ shares }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("Share error:", err);
    return NextResponse.json({ error: "No se pudo registrar el compartido." }, { status: 500 });
  }
}

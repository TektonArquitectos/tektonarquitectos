import { NextResponse } from "next/server";
import { getPublicProjects } from "@/lib/projects";

export const dynamic = "force-dynamic";

export async function GET() {
  const projects = await getPublicProjects();
  return NextResponse.json(
    { projects },
    {
      // La CDN de Vercel guarda la lista 60 s y la renueva en segundo plano,
      // así los visitantes no esperan a que arranque la base de datos.
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=86400" },
    }
  );
}

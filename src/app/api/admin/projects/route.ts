import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { requireAdmin } from "@/lib/auth";
import { getAllProjectsAdmin, createProject } from "@/lib/projects";
import { leerProyecto } from "@/lib/projectInput";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const projects = await getAllProjectsAdmin();
  return NextResponse.json({ projects });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  try {
    const data = leerProyecto(await req.json());
    if (!data.title || !data.images.length) {
      return NextResponse.json({ error: "Título e imágenes son requeridos." }, { status: 400 });
    }
    const id = `p-${nanoid(10)}`;
    const slug = await createProject({ ...data, id });
    revalidatePath("/proyectos");
    revalidatePath(`/proyectos/${slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true, id, slug });
  } catch (err) {
    console.error("Create project error:", err);
    return NextResponse.json(
      { error: "No se pudo crear el proyecto. Verifica que la base de datos esté configurada." },
      { status: 500 }
    );
  }
}

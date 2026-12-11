import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { updateProject, deleteProject, getProjectById } from "@/lib/projects";
import { leerProyecto } from "@/lib/projectInput";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  try {
    const data = leerProyecto(await req.json());
    if (!data.title || !data.images.length) {
      return NextResponse.json({ error: "Título e imágenes son requeridos." }, { status: 400 });
    }
    const slug = await updateProject(params.id, data);
    // La ficha y el índice se regeneran al momento; si se retiró, deja de mostrarse.
    revalidatePath("/proyectos");
    if (slug) revalidatePath(`/proyectos/${slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true, slug });
  } catch (err) {
    console.error("Update project error:", err);
    return NextResponse.json({ error: "No se pudo actualizar el proyecto." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "No autorizado." }, { status: 401 });

  try {
    const p = await getProjectById(params.id);
    await deleteProject(params.id);
    revalidatePath("/proyectos");
    if (p?.slug) revalidatePath(`/proyectos/${p.slug}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete project error:", err);
    return NextResponse.json({ error: "No se pudo eliminar el proyecto." }, { status: 500 });
  }
}

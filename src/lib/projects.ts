import { ensureSchema, sql, toPgArray } from "@/lib/db";
import { PROJECTS as STATIC_PROJECTS } from "@/lib/data";
import { CATALOG_PROJECTS, CATALOG_MERGES } from "@/lib/catalogo";
import { CATALOG_IA_UPDATES } from "@/lib/catalogo-ia";
import { slugify } from "@/lib/taxonomia";

export interface DbProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  images: string[];
  location: string;
  area: string;
  year: string;
  category: string;
  badge: string;
  likes: number;
  comments: number;
  /** borrador | en-revision | publicado | retirado */
  status: string;
  featured: boolean;
  /** Perfiles de cliente a los que sirve el caso. */
  profiles: string[];
  /** Qué parte hizo Tekton: diseno, ingenieria, supervision, ejecucion, colaboracion. */
  scope: string[];
  phase: string;
  /** El encargo: qué necesitaba resolver el cliente. */
  need: string;
  /** La intervención: qué se decidió y por qué. */
  decision: string;
  /** Resultado comprobado. */
  result: string;
  /** Participantes y aliados autorizados. */
  partners: string;
  /** Tipo de cada imagen (url → tipo). */
  image_kinds: Record<string, string>;
}

/** Campos que el administrador puede editar. */
export interface ProjectInput {
  title: string; description: string; images: string[];
  location: string; area: string; year: string; category: string; badge: string;
  status?: string; featured?: boolean; profiles?: string[]; scope?: string[]; phase?: string;
  need?: string; decision?: string; result?: string; partners?: string;
  image_kinds?: Record<string, string>;
}

function rowToProject(row: any): DbProject {
  return {
    id: row.id,
    slug: row.slug || slugify(row.title ?? row.id),
    title: row.title,
    description: row.description,
    images: row.images ?? [],
    location: row.location,
    area: row.area,
    year: row.project_date,
    category: row.category,
    badge: row.badge,
    likes: Number(row.likes ?? 0),
    comments: Number(row.comments ?? 0),
    status: row.status ?? "publicado",
    featured: Boolean(row.featured),
    profiles: row.profiles ?? [],
    scope: row.scope ?? [],
    phase: row.phase ?? "",
    need: row.need ?? "",
    decision: row.decision ?? "",
    result: row.result ?? "",
    partners: row.partners ?? "",
    image_kinds: row.image_kinds ?? {},
  };
}

function staticFallback(): DbProject[] {
  const extra = new Map(CATALOG_MERGES.map((m) => [m.id, m.images]));
  const ia = new Map(CATALOG_IA_UPDATES.map((u) => [u.id, u]));
  const usados = new Set<string>();
  return [...STATIC_PROJECTS, ...CATALOG_PROJECTS].map((p) => {
    let slug = slugify(p.title);
    for (let n = 2; usados.has(slug); n++) slug = `${slugify(p.title)}-${n}`;
    usados.add(slug);
    return {
      id: p.id,
      slug,
      title: p.title,
      description: ia.get(p.id)?.description ?? p.description,
      images: ia.get(p.id)?.images ?? [...p.images, ...(extra.get(p.id) ?? []).filter((i) => !p.images.includes(i))],
      location: p.location,
      area: p.area,
      year: p.year,
      category: p.category,
      badge: p.badge,
      likes: 0,
      comments: 0,
      status: "publicado",
      featured: false,
      profiles: [],
      scope: [],
      phase: "",
      need: "",
      decision: "",
      result: "",
      partners: "",
      image_kinds: {},
    };
  });
}

/** Lista pública: solo proyectos publicados. Si la DB no está configurada, usa el contenido estático original. */
export async function getPublicProjects(): Promise<DbProject[]> {
  try {
    await ensureSchema();
    const { rows } = await sql`
      SELECT p.*,
        (SELECT COUNT(*) FROM project_likes l WHERE l.project_id = p.id) AS likes,
        (SELECT COUNT(*) FROM project_comments c WHERE c.project_id = p.id) AS comments
      FROM projects p
      WHERE p.status = 'publicado'
      ORDER BY sort_order ASC, created_at ASC;
    `;
    return rows.map(rowToProject);
  } catch (err) {
    console.warn("DB no disponible, usando datos estáticos de proyectos:", (err as Error).message);
    return staticFallback();
  }
}

/** Todos los proyectos, en cualquier estado (solo para el administrador). */
export async function getAllProjectsAdmin(): Promise<DbProject[]> {
  await ensureSchema();
  const { rows } = await sql`
    SELECT p.*,
      (SELECT COUNT(*) FROM project_likes l WHERE l.project_id = p.id) AS likes,
      (SELECT COUNT(*) FROM project_comments c WHERE c.project_id = p.id) AS comments
    FROM projects p
    ORDER BY sort_order ASC, created_at ASC;
  `;
  return rows.map(rowToProject);
}

export async function getProjectById(id: string): Promise<DbProject | null> {
  try {
    await ensureSchema();
    const { rows } = await sql`
      SELECT p.*,
        (SELECT COUNT(*) FROM project_likes l WHERE l.project_id = p.id) AS likes,
        (SELECT COUNT(*) FROM project_comments c WHERE c.project_id = p.id) AS comments
      FROM projects p WHERE p.id = ${id};
    `;
    if (!rows[0]) return null;
    return rowToProject(rows[0]);
  } catch (err) {
    const fallback = staticFallback().find((p) => p.id === id);
    return fallback ?? null;
  }
}

/** Ficha pública por URL. Devuelve null si no existe o no está publicada. */
export async function getPublicProjectBySlug(slug: string): Promise<DbProject | null> {
  try {
    await ensureSchema();
    const { rows } = await sql`
      SELECT p.*,
        (SELECT COUNT(*) FROM project_likes l WHERE l.project_id = p.id) AS likes,
        (SELECT COUNT(*) FROM project_comments c WHERE c.project_id = p.id) AS comments
      FROM projects p WHERE p.slug = ${slug} AND p.status = 'publicado';
    `;
    return rows[0] ? rowToProject(rows[0]) : null;
  } catch {
    return staticFallback().find((p) => p.slug === slug) ?? null;
  }
}

async function slugLibre(title: string): Promise<string> {
  const base = slugify(title);
  const { rows } = await sql`SELECT slug FROM projects WHERE slug = ${base} OR slug LIKE ${base + "-%"};`;
  const ocupados = new Set(rows.map((r) => r.slug as string));
  let slug = base;
  for (let n = 2; ocupados.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function createProject(data: ProjectInput & { id: string }): Promise<string> {
  await ensureSchema();
  const { rows } = await sql`SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM projects;`;
  const nextOrder = rows[0]?.next ?? 0;
  const slug = await slugLibre(data.title);
  await sql`
    INSERT INTO projects (id, slug, title, description, images, location, area, project_date, category, badge, sort_order,
      status, featured, profiles, scope, phase, need, decision, result, partners, image_kinds, updated_at)
    VALUES (${data.id}, ${slug}, ${data.title}, ${data.description}, ${toPgArray(data.images)}::text[], ${data.location}, ${data.area},
      ${data.year}, ${data.category}, ${data.badge}, ${nextOrder},
      ${data.status ?? "borrador"}, ${data.featured ?? false}, ${toPgArray(data.profiles ?? [])}::text[], ${toPgArray(data.scope ?? [])}::text[],
      ${data.phase ?? ""}, ${data.need ?? ""}, ${data.decision ?? ""}, ${data.result ?? ""}, ${data.partners ?? ""},
      ${JSON.stringify(data.image_kinds ?? {})}::jsonb, now());
  `;
  return slug;
}

/** Actualiza un proyecto. La URL (slug) no cambia al cambiar el título, para no romper enlaces compartidos. */
export async function updateProject(id: string, data: ProjectInput): Promise<string | null> {
  await ensureSchema();
  const { rows } = await sql`
    UPDATE projects SET
      title = ${data.title}, description = ${data.description}, images = ${toPgArray(data.images)}::text[],
      location = ${data.location}, area = ${data.area}, project_date = ${data.year},
      category = ${data.category}, badge = ${data.badge},
      status = ${data.status ?? "publicado"}, featured = ${data.featured ?? false},
      profiles = ${toPgArray(data.profiles ?? [])}::text[], scope = ${toPgArray(data.scope ?? [])}::text[],
      phase = ${data.phase ?? ""}, need = ${data.need ?? ""}, decision = ${data.decision ?? ""},
      result = ${data.result ?? ""}, partners = ${data.partners ?? ""},
      image_kinds = ${JSON.stringify(data.image_kinds ?? {})}::jsonb,
      updated_at = now()
    WHERE id = ${id}
    RETURNING slug;
  `;
  return (rows[0]?.slug as string) ?? null;
}

export async function deleteProject(id: string) {
  await ensureSchema();
  await sql`DELETE FROM projects WHERE id = ${id};`;
}

// ── Likes ──────────────────────────────────────────────────────
export async function likeProject(projectId: string, visitorId: string): Promise<number> {
  await ensureSchema();
  await sql`
    INSERT INTO project_likes (project_id, visitor_id)
    VALUES (${projectId}, ${visitorId})
    ON CONFLICT (project_id, visitor_id) DO NOTHING;
  `;
  const { rows } = await sql`SELECT COUNT(*)::int AS count FROM project_likes WHERE project_id = ${projectId};`;
  return rows[0]?.count ?? 0;
}

export async function unlikeProject(projectId: string, visitorId: string): Promise<number> {
  await ensureSchema();
  await sql`DELETE FROM project_likes WHERE project_id = ${projectId} AND visitor_id = ${visitorId};`;
  const { rows } = await sql`SELECT COUNT(*)::int AS count FROM project_likes WHERE project_id = ${projectId};`;
  return rows[0]?.count ?? 0;
}

export async function hasLiked(projectId: string, visitorId: string): Promise<boolean> {
  await ensureSchema();
  const { rows } = await sql`
    SELECT 1 FROM project_likes WHERE project_id = ${projectId} AND visitor_id = ${visitorId};
  `;
  return rows.length > 0;
}

// ── Contadores en vivo ─────────────────────────────────────────
// La lista de proyectos se guarda unos segundos en la CDN para que cargue
// rápido; los contadores se piden aparte y SIN caché, para que un like,
// comentario o compartido se vea de inmediato para todos.
export interface ProjectStats {
  likes: number;
  comments: number;
  shares: number;
  liked?: boolean;
}

export async function getProjectStats(projectId: string, visitorId?: string): Promise<ProjectStats> {
  await ensureSchema();
  const { rows } = await sql`
    SELECT
      (SELECT COUNT(*)::int FROM project_likes WHERE project_id = ${projectId}) AS likes,
      (SELECT COUNT(*)::int FROM project_comments WHERE project_id = ${projectId}) AS comments,
      (SELECT COUNT(*)::int FROM project_shares WHERE project_id = ${projectId}) AS shares,
      EXISTS (SELECT 1 FROM project_likes WHERE project_id = ${projectId} AND visitor_id = ${visitorId ?? ''}) AS liked;
  `;
  const r = rows[0] ?? {};
  return { likes: Number(r.likes ?? 0), comments: Number(r.comments ?? 0), shares: Number(r.shares ?? 0), liked: Boolean(r.liked) };
}

export async function getAllProjectStats(): Promise<Record<string, ProjectStats>> {
  await ensureSchema();
  const { rows } = await sql`
    SELECT p.id,
      (SELECT COUNT(*)::int FROM project_likes l WHERE l.project_id = p.id) AS likes,
      (SELECT COUNT(*)::int FROM project_comments c WHERE c.project_id = p.id) AS comments,
      (SELECT COUNT(*)::int FROM project_shares s WHERE s.project_id = p.id) AS shares
    FROM projects p;
  `;
  return Object.fromEntries(rows.map((r) => [r.id, { likes: Number(r.likes), comments: Number(r.comments), shares: Number(r.shares) }]));
}

export async function addShare(projectId: string): Promise<number> {
  await ensureSchema();
  await sql`INSERT INTO project_shares (project_id) VALUES (${projectId});`;
  const { rows } = await sql`SELECT COUNT(*)::int AS count FROM project_shares WHERE project_id = ${projectId};`;
  return rows[0]?.count ?? 0;
}

export async function resetLikes(projectId: string) {
  await ensureSchema();
  await sql`DELETE FROM project_likes WHERE project_id = ${projectId};`;
}

// ── Comments ───────────────────────────────────────────────────
export interface DbComment {
  id: number;
  project_id: string;
  author_name: string;
  comment: string;
  created_at: string;
}

export async function getComments(projectId: string): Promise<DbComment[]> {
  await ensureSchema();
  const { rows } = await sql`
    SELECT * FROM project_comments WHERE project_id = ${projectId} ORDER BY created_at ASC;
  `;
  return rows as DbComment[];
}

export async function addComment(projectId: string, authorName: string, comment: string): Promise<DbComment> {
  await ensureSchema();
  const { rows } = await sql`
    INSERT INTO project_comments (project_id, author_name, comment)
    VALUES (${projectId}, ${authorName}, ${comment})
    RETURNING *;
  `;
  return rows[0] as DbComment;
}

export async function deleteComment(commentId: number) {
  await ensureSchema();
  await sql`DELETE FROM project_comments WHERE id = ${commentId};`;
}

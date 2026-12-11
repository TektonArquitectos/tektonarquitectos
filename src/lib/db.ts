import { sql } from "@vercel/postgres";
import { neonConfig } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { slugify } from "@/lib/taxonomia";
import { PROJECTS, BLOG_SEED } from "@/lib/data";
import { CATALOG_PROJECTS, CATALOG_MERGES, CATALOG_SEED_NAME } from "@/lib/catalogo";
import { CATALOG_IA_UPDATES, CATALOG_IA_SEED_NAME } from "@/lib/catalogo-ia";

// ─────────────────────────────────────────────────────────────
// Capa de acceso a datos (Vercel Postgres).
// Todas las escrituras del admin quedan aquí — nada se guarda en
// localStorage, así que los cambios se ven para todos los
// visitantes de inmediato, desde cualquier dispositivo.
// ─────────────────────────────────────────────────────────────

// @vercel/postgres envía cada consulta como fetch() y Next.js 14 guarda esas
// respuestas en su caché de datos: el sitio seguía mostrando resultados viejos
// aunque la base de datos ya tuviera cambios. Toda consulta va sin caché.
neonConfig.fetchFunction = (input: RequestInfo | URL, init?: RequestInit) =>
  fetch(input, { ...init, cache: "no-store" });

let schemaReady: Promise<void> | null = null;

/** Convierte un array de JS a un literal de array de Postgres, ej. ["a","b"] → '{"a","b"}'. */
export function toPgArray(arr: string[]): string {
  return `{${arr.map((s) => `"${s.replace(/"/g, '\\"')}"`).join(",")}}`;
}

/** Credenciales por defecto solicitadas para el primer acceso. */
const SEED_ADMIN_EMAIL = "habzerl753@gmail.com";
const SEED_ADMIN_PASSWORD = "77513278";

/**
 * Crea las tablas si no existen y siembra el primer admin.
 * Se ejecuta una sola vez por instancia de servidor (idempotente).
 */
export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS admins (
          email TEXT PRIMARY KEY,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS projects (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          images TEXT[] NOT NULL DEFAULT '{}',
          location TEXT NOT NULL DEFAULT '',
          area TEXT NOT NULL DEFAULT '',
          project_date TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'residencial',
          badge TEXT NOT NULL DEFAULT '',
          featured BOOLEAN NOT NULL DEFAULT false,
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS project_likes (
          id SERIAL PRIMARY KEY,
          project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          visitor_id TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          UNIQUE (project_id, visitor_id)
        );
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS project_comments (
          id SERIAL PRIMARY KEY,
          project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          author_name TEXT NOT NULL,
          comment TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `;
      // Cada vez que alguien comparte un proyecto (botón «Compartir» del detalle).
      await sql`
        CREATE TABLE IF NOT EXISTS project_shares (
          id SERIAL PRIMARY KEY,
          project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS blog_posts (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          body TEXT NOT NULL DEFAULT '',
          full_content TEXT NOT NULL DEFAULT '',
          image TEXT NOT NULL DEFAULT '',
          tag TEXT NOT NULL DEFAULT '',
          read_time TEXT NOT NULL DEFAULT '5 min',
          post_date TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `;

      // Siembra el primer administrador si la tabla está vacía.
      const { rows } = await sql`SELECT COUNT(*)::int AS count FROM admins;`;
      if (rows[0]?.count === 0) {
        const hash = await bcrypt.hash(SEED_ADMIN_PASSWORD, 10);
        await sql`
          INSERT INTO admins (email, password_hash)
          VALUES (${SEED_ADMIN_EMAIL.toLowerCase()}, ${hash})
          ON CONFLICT (email) DO NOTHING;
        `;
      }

      // Siembra los proyectos y publicaciones de blog actuales del sitio
      // la primera vez, para que la transición a base de datos no borre
      // el contenido existente.
      const { rows: projRows } = await sql`SELECT COUNT(*)::int AS count FROM projects;`;
      if (projRows[0]?.count === 0) {
        for (let i = 0; i < PROJECTS.length; i++) {
          const p = PROJECTS[i];
          await sql`
            INSERT INTO projects (id, title, description, images, location, area, project_date, category, badge, sort_order)
            VALUES (${p.id}, ${p.title}, ${p.description}, ${toPgArray(p.images)}::text[], ${p.location}, ${p.area}, ${p.year}, ${p.category}, ${p.badge}, ${i})
            ON CONFLICT (id) DO NOTHING;
          `;
        }
      }

      await seedCatalog();
      await seedCatalogIA();
      await migrarV2();

      const { rows: blogRows } = await sql`SELECT COUNT(*)::int AS count FROM blog_posts;`;
      if (blogRows[0]?.count === 0) {
        for (let i = 0; i < BLOG_SEED.length; i++) {
          const b = BLOG_SEED[i];
          await sql`
            INSERT INTO blog_posts (id, title, body, full_content, image, tag, read_time, post_date, sort_order)
            VALUES (${b.id}, ${b.title}, ${b.body}, ${b.full}, ${b.image}, ${b.tag}, ${b.read}, ${b.date}, ${i})
            ON CONFLICT (id) DO NOTHING;
          `;
        }
      }
    })().catch((err) => {
      // Si algo falla, se vuelve a intentar en la siguiente petición en vez de quedar roto.
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

/**
 * Agrega los proyectos del catálogo de renders UNA sola vez.
 * El registro en content_seeds evita que vuelvan a aparecer si un admin
 * los edita o los borra después desde el panel.
 *
 * Cada paso es idempotente, así que varias instancias de Vercel pueden
 * ejecutarlo al mismo tiempo sin duplicar nada. El lote se marca como
 * aplicado solo al final, y un fallo aquí nunca tumba el sitio: se
 * registra y se reintenta en el siguiente arranque.
 */
async function seedCatalog() {
  try {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS content_seeds (
          name TEXT PRIMARY KEY,
          applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
        );
      `;
    } catch {
      // Carrera con otra instancia creando la misma tabla al mismo tiempo: ya existe.
    }

    const { rows: done } = await sql`SELECT 1 FROM content_seeds WHERE name = ${CATALOG_SEED_NAME};`;
    if (done.length > 0) return;

    const { rows } = await sql`SELECT COALESCE(MAX(sort_order), -1) + 1 AS next FROM projects;`;
    let order = Number(rows[0]?.next ?? 0);
    for (const p of CATALOG_PROJECTS) {
      await sql`
        INSERT INTO projects (id, title, description, images, location, area, project_date, category, badge, sort_order)
        VALUES (${p.id}, ${p.title}, ${p.description}, ${toPgArray(p.images)}::text[], ${p.location}, ${p.area}, ${p.year}, ${p.category}, ${p.badge}, ${order++})
        ON CONFLICT (id) DO NOTHING;
      `;
    }
    // Renders reales de proyectos que ya estaban publicados: se agregan, en orden,
    // después de sus imágenes actuales y sin repetir las que ya tenga.
    for (const m of CATALOG_MERGES) {
      await sql`
        UPDATE projects
        SET images = images || ARRAY(
              SELECT u FROM unnest(${toPgArray(m.images)}::text[]) WITH ORDINALITY AS t(u, n)
              WHERE u <> ALL(images) ORDER BY n
            ),
            updated_at = now()
        WHERE id = ${m.id};
      `;
    }

    await sql`
      INSERT INTO content_seeds (name) VALUES (${CATALOG_SEED_NAME})
      ON CONFLICT (name) DO NOTHING;
    `;
  } catch (err) {
    console.warn("No se pudo agregar el catálogo de proyectos (se reintentará):", (err as Error).message);
  }
}

/**
 * Cambia, UNA sola vez, la galería de cada proyecto del catálogo por sus renders
 * hiperrealistas y actualiza su descripción. Solo toca los proyectos que siguen
 * existiendo; si un admin los cambia después, el cambio se respeta.
 * Requiere que el catálogo ya esté sembrado; si no, se reintenta en el siguiente arranque.
 */
async function seedCatalogIA() {
  try {
    const { rows: base } = await sql`SELECT 1 FROM content_seeds WHERE name = ${CATALOG_SEED_NAME};`;
    if (base.length === 0) return;
    const { rows: done } = await sql`SELECT 1 FROM content_seeds WHERE name = ${CATALOG_IA_SEED_NAME};`;
    if (done.length > 0) return;

    for (const p of CATALOG_IA_UPDATES) {
      await sql`
        UPDATE projects
        SET images = ${toPgArray(p.images)}::text[],
            description = ${p.description},
            updated_at = now()
        WHERE id = ${p.id};
      `;
    }

    await sql`
      INSERT INTO content_seeds (name) VALUES (${CATALOG_IA_SEED_NAME})
      ON CONFLICT (name) DO NOTHING;
    `;
  } catch (err) {
    console.warn("No se pudieron aplicar los renders hiperrealistas (se reintentará):", (err as Error).message);
  }
}

/**
 * Versión 2 del esquema: fichas de caso, solicitudes (leads) y su seguimiento.
 * Solo AGREGA columnas y tablas (nada se borra), así los registros existentes
 * siguen funcionando. Cada paso es idempotente.
 */
async function migrarV2() {
  try {
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS slug TEXT;`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'publicado';`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS profiles TEXT[] NOT NULL DEFAULT '{}';`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS scope TEXT[] NOT NULL DEFAULT '{}';`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS phase TEXT NOT NULL DEFAULT '';`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS need TEXT NOT NULL DEFAULT '';`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS decision TEXT NOT NULL DEFAULT '';`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS result TEXT NOT NULL DEFAULT '';`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS partners TEXT NOT NULL DEFAULT '';`;
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS image_kinds JSONB NOT NULL DEFAULT '{}'::jsonb;`;

    // URL permanente para cada proyecto que todavía no tenga una.
    const { rows: sinSlug } = await sql`SELECT id, title FROM projects WHERE slug IS NULL OR slug = '' ORDER BY sort_order, created_at;`;
    if (sinSlug.length) {
      const { rows: usados } = await sql`SELECT slug FROM projects WHERE slug IS NOT NULL;`;
      const ocupados = new Set(usados.map((r) => r.slug as string));
      for (const p of sinSlug) {
        const base = slugify(p.title as string);
        let slug = base;
        for (let n = 2; ocupados.has(slug); n++) slug = `${base}-${n}`;
        ocupados.add(slug);
        await sql`UPDATE projects SET slug = ${slug} WHERE id = ${p.id} AND (slug IS NULL OR slug = '');`;
      }
    }
    try {
      await sql`CREATE UNIQUE INDEX IF NOT EXISTS projects_slug_key ON projects (slug);`;
    } catch {
      // Otra instancia lo creó al mismo tiempo.
    }

    await sql`
      CREATE TABLE IF NOT EXISTS leads (
        id SERIAL PRIMARY KEY,
        submission_id TEXT NOT NULL UNIQUE,
        nombre TEXT NOT NULL,
        contacto TEXT NOT NULL,
        necesidad TEXT NOT NULL DEFAULT '',
        perfil TEXT NOT NULL DEFAULT '',
        categoria TEXT NOT NULL DEFAULT '',
        project_id TEXT,
        project_title TEXT NOT NULL DEFAULT '',
        servicio TEXT NOT NULL DEFAULT '',
        formulario TEXT NOT NULL DEFAULT '',
        pagina TEXT NOT NULL DEFAULT '',
        aliado TEXT NOT NULL DEFAULT '',
        primer_origen JSONB NOT NULL DEFAULT '{}'::jsonb,
        ultimo_origen JSONB NOT NULL DEFAULT '{}'::jsonb,
        detalles JSONB NOT NULL DEFAULT '{}'::jsonb,
        acepta_marketing BOOLEAN NOT NULL DEFAULT false,
        status TEXT NOT NULL DEFAULT 'recibida',
        responsable TEXT NOT NULL DEFAULT '',
        siguiente_accion TEXT NOT NULL DEFAULT '',
        vence TEXT NOT NULL DEFAULT '',
        motivo TEXT NOT NULL DEFAULT '',
        reactivar TEXT NOT NULL DEFAULT '',
        monto_contratado NUMERIC,
        monto_cobrado NUMERIC,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS lead_events (
        id SERIAL PRIMARY KEY,
        lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
        tipo TEXT NOT NULL,
        texto TEXT NOT NULL DEFAULT '',
        autor TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL,
        updated_by TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `;
  } catch (err) {
    console.warn("Migración v2 incompleta (se reintentará):", (err as Error).message);
    throw err;
  }
}

export { sql };

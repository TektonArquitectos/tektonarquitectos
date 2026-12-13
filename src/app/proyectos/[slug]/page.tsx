import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getPublicProjectBySlug, getPublicProjects, DbProject } from "@/lib/projects";
import { ALCANCES, CATEGORIAS, FASES, PERFILES, TIPOS_IMAGEN, labelDe, perfilesDe, tipoImagen } from "@/lib/taxonomia";
import { optimizable } from "@/lib/img";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import GaleriaCaso from "@/components/projects/GaleriaCaso";
import AccionesCaso from "@/components/projects/AccionesCaso";
import EtiquetaImagen from "@/components/projects/EtiquetaImagen";
import ConsultaRapida from "@/components/leads/ConsultaRapida";
import { SITE_URL } from "@/lib/sitio";

// Se genera en cada visita: una ficha retirada en /admin deja de verse al instante.
export const dynamic = "force-dynamic";

function resumen(p: DbProject): string {
  const base = p.need || p.description;
  return base.length > 155 ? `${base.slice(0, 152).trimEnd()}…` : base;
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await getPublicProjectBySlug(params.slug);
  if (!p) return { title: "Proyecto no encontrado", robots: { index: false } };
  const tipo = labelDe(CATEGORIAS, p.category);
  const img = p.images[0];
  const etiqueta = img ? labelDe(TIPOS_IMAGEN, tipoImagen(img, p.image_kinds)) : "";
  return {
    title: `${p.title} · ${tipo} en ${p.location || "Hidalgo"}`,
    description: resumen(p),
    alternates: { canonical: `/proyectos/${p.slug}` },
    openGraph: {
      title: `${p.title} | Tekton Arquitectos`,
      description: `${resumen(p)}${etiqueta ? ` (Imagen: ${etiqueta.toLowerCase()})` : ""}`,
      url: `/proyectos/${p.slug}`,
      type: "article",
      images: img ? [{ url: img, alt: `${p.title} — ${etiqueta}` }] : undefined,
    },
  };
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="py-6 border-t border-carbon/10">
      <h2 className="font-display font-bold text-lg sm:text-xl text-carbon mb-3">{titulo}</h2>
      <div className="text-carbon/80 text-sm sm:text-base leading-relaxed whitespace-pre-line">{children}</div>
    </section>
  );
}

export default async function FichaProyecto({ params }: { params: { slug: string } }) {
  const p = await getPublicProjectBySlug(params.slug);
  if (!p) notFound();

  const perfiles = perfilesDe(p.category, p.profiles);
  const perfilPrincipal = PERFILES.find((x) => x.id === perfiles[0]);
  const todos = await getPublicProjects();
  const relacionados = todos
    .filter((x) => x.id !== p.id)
    .map((x) => ({ x, puntos: (x.category === p.category ? 2 : 0) + perfilesDe(x.category, x.profiles).filter((y) => perfiles.includes(y)).length }))
    .filter((r) => r.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, 3)
    .map((r) => r.x);

  const municipio = p.location.split(",")[0]?.trim() ?? "";
  const datos: [string, string][] = [
    ["Tipo de proyecto", labelDe(CATEGORIAS, p.category)],
    ["Ubicación", p.location],
    ["Superficie", p.area],
    ["Año", p.year],
    ["Fase", p.phase ? labelDe(FASES, p.phase) : ""],
  ].filter(([, v]) => v) as [string, string][];

  const modalProject = {
    id: p.id, slug: p.slug, title: p.title, description: p.description, images: p.images, location: p.location,
    area: p.area, year: p.year, category: p.category, badge: p.badge, likes: p.likes, comments: p.comments,
  };

  // Datos estructurados del caso para que Google lo relacione con Tekton y su ubicación.
  const absoluta = (src: string) => (src.startsWith("http") ? src : `${SITE_URL}${src}`);
  const casoJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.title,
    description: resumen(p),
    url: `${SITE_URL}/proyectos/${p.slug}`,
    inLanguage: "es-MX",
    genre: labelDe(CATEGORIAS, p.category),
    ...(p.images.length ? { image: p.images.slice(0, 6).map(absoluta) } : {}),
    ...(p.location ? { locationCreated: { "@type": "Place", name: p.location } } : {}),
    creator: { "@type": "LocalBusiness", "@id": SITE_URL, name: "Tekton Arquitectos, Diseño e Ingeniería" },
  };

  return (
    <>
      <BreadcrumbJsonLd items={[{ name: "Proyectos", path: "/proyectos" }, { name: p.title, path: `/proyectos/${p.slug}` }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(casoJsonLd).replace(/</g, "\\u003c") }} />
      <article className="bg-bone pt-24 sm:pt-32 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <nav aria-label="Migas de pan" className="text-xs text-titanium mb-4">
            <ol className="flex flex-wrap gap-1.5">
              <li><Link href="/" className="hover:text-carbon underline-offset-2 hover:underline">Inicio</Link> /</li>
              <li><Link href="/proyectos" className="hover:text-carbon underline-offset-2 hover:underline">Proyectos</Link> /</li>
              <li aria-current="page" className="text-carbon">{p.title}</li>
            </ol>
          </nav>

          <header className="mb-6">
            <p className="text-xs font-display font-semibold uppercase tracking-widest text-green-arch mb-2">
              {labelDe(CATEGORIAS, p.category)}{municipio ? ` · ${municipio}` : ""}
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-4xl text-carbon leading-tight">{p.title}</h1>
            {p.scope.length > 0 && (
              <p className="mt-3 text-sm text-carbon/80">
                <span className="font-semibold">Participación de Tekton:</span> {p.scope.map((s) => labelDe(ALCANCES, s)).join(", ")}.
              </p>
            )}
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
            <div>
              <GaleriaCaso projectId={p.id} title={p.title} images={p.images} kinds={p.image_kinds} />

              <dl className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {datos.map(([k, v]) => (
                  <div key={k} className="bg-white rounded-xl px-4 py-3">
                    <dt className="text-[11px] uppercase tracking-wide text-titanium">{k}</dt>
                    <dd className="font-display font-semibold text-sm text-carbon mt-0.5">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4">
                {p.need ? (
                  <Seccion titulo="El encargo">{p.need}</Seccion>
                ) : (
                  <Seccion titulo="Sobre el proyecto">{p.description}</Seccion>
                )}
                {p.decision && <Seccion titulo="La intervención">{p.decision}</Seccion>}
                {p.result && <Seccion titulo="El resultado">{p.result}</Seccion>}
                {p.partners && <Seccion titulo="Participantes">{p.partners}</Seccion>}
                {p.need && p.description && <Seccion titulo="Descripción">{p.description}</Seccion>}
              </div>

              <p className="mt-2 text-xs text-titanium">
                Cada imagen indica si es una fotografía, un render de diseño o una visualización conceptual.
                {p.images.some((i) => tipoImagen(i, p.image_kinds) === "ia") &&
                  " Las visualizaciones generadas con IA muestran la intención de diseño y no son fotografías de la obra terminada."}
              </p>
            </div>

            <aside className="lg:sticky lg:top-28 space-y-4">
              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <h2 className="font-display font-bold text-lg text-carbon mb-1">
                  {perfilPrincipal?.cta ?? "Hablar sobre mi proyecto"}
                </h2>
                <p className="text-titanium text-xs mb-4">
                  Cuéntanos qué necesitas. Guardamos de qué caso vienes para no preguntarte lo mismo.
                </p>
                <ConsultaRapida
                  formulario="ficha_proyecto"
                  proyecto={{ id: p.id, title: p.title }}
                  perfil={perfiles[0] ?? ""}
                  categoria={p.category}
                  boton="Solicitar revisión inicial"
                />
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm">
                <AccionesCaso project={modalProject} municipio={municipio} />
              </div>
              <p className="text-xs text-titanium text-center">
                ¿Buscas el servicio? Revisa <Link href="/servicios" className="text-green-arch underline">nuestros servicios</Link>.
              </p>
            </aside>
          </div>

          {relacionados.length > 0 && (
            <section className="mt-14" aria-labelledby="relacionados">
              <h2 id="relacionados" className="font-display font-bold text-xl text-carbon mb-4">Otros casos parecidos</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relacionados.map((r) => (
                  <li key={r.id}>
                    <Link href={`/proyectos/${r.slug}`} className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                      <div className="relative aspect-[4/3]">
                        {r.images[0] && (
                          <Image src={r.images[0]} alt={r.title} fill sizes="(max-width: 640px) 100vw, 33vw" loading="lazy"
                            className="object-cover" unoptimized={!optimizable(r.images[0])} />
                        )}
                        {r.images[0] && <EtiquetaImagen tipo={tipoImagen(r.images[0], r.image_kinds)} className="absolute left-2 bottom-2" />}
                      </div>
                      <div className="p-4">
                        <p className="font-display font-bold text-sm text-carbon group-hover:text-green-arch">{r.title}</p>
                        <p className="text-xs text-titanium mt-0.5">{r.location}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="mt-10">
            <Link href="/proyectos#indice" className="text-sm font-display font-semibold text-green-arch underline underline-offset-2">
              ← Volver a todos los proyectos
            </Link>
          </p>
        </div>
      </article>
    </>
  );
}

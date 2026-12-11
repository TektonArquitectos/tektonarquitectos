'use client';
import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { optimizable } from '@/lib/img';
import { trackEvent } from '@/lib/analytics';
import { ALCANCES, CATEGORIAS, PERFILES, ImageKind, labelDe, perfilesDe } from '@/lib/taxonomia';
import EtiquetaImagen from '@/components/projects/EtiquetaImagen';

/** Lo que necesita una tarjeta del índice (se envía desde el servidor, ya en el HTML inicial). */
export interface ProyectoIndice {
  id: string;
  slug: string;
  title: string;
  description: string;
  need: string;
  image: string;
  imageKind: ImageKind;
  location: string;
  year: string;
  category: string;
  profiles: string[];
  scope: string[];
  featured: boolean;
}

function frase(p: ProyectoIndice) {
  const t = p.need || p.description;
  return t.length > 140 ? `${t.slice(0, 137).trimEnd()}…` : t;
}

function Tarjeta({ p, destacada = false }: { p: ProyectoIndice; destacada?: boolean }) {
  const municipio = p.location.split(',')[0]?.trim();
  return (
    <Link href={`/proyectos/${p.slug}`}
      onClick={() => trackEvent('project_card_click', { project_id: p.id, featured: destacada })}
      className="group flex flex-col h-full bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow focus-visible:ring-4 focus-visible:ring-green-cta/50">
      <div className={`relative ${destacada ? 'aspect-[16/10]' : 'aspect-[4/3]'} bg-carbon/10`}>
        {p.image && (
          <Image src={p.image} alt={p.title} fill loading="lazy"
            sizes={destacada ? '(min-width: 1024px) 33vw, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" unoptimized={!optimizable(p.image)} />
        )}
        {p.image && <EtiquetaImagen tipo={p.imageKind} className="absolute left-3 bottom-3" />}
        <span className="absolute top-3 left-3 bg-white/90 text-carbon text-[10px] font-display font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full">
          {labelDe(CATEGORIAS, p.category)}
        </span>
      </div>
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <h3 className="font-display font-bold text-base text-carbon leading-snug group-hover:text-green-arch">
          {p.title}{municipio ? <span className="font-normal text-titanium"> · {municipio}</span> : null}
        </h3>
        {p.scope.length > 0 && (
          <p className="text-xs text-green-arch font-semibold mt-1">{p.scope.map((s) => labelDe(ALCANCES, s)).join(' · ')}</p>
        )}
        {frase(p) && <p className="text-sm text-titanium mt-2 leading-relaxed line-clamp-3">{frase(p)}</p>}
        <span className="mt-auto pt-3 text-sm font-display font-bold text-green-arch">Ver el caso →</span>
      </div>
    </Link>
  );
}

export default function ProyectosIndice({ proyectos }: { proyectos: ProyectoIndice[] }) {
  const router = useRouter();
  const [perfil, setPerfil] = useState('');
  const [tipo, setTipo] = useState('');

  // Filtros en la URL: se pueden compartir y se conservan al volver de una ficha.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setPerfil(q.get('perfil') ?? '');
    setTipo(q.get('tipo') ?? '');
    // Enlaces antiguos del tipo /proyectos#p1 → ficha permanente.
    const hash = window.location.hash.slice(1);
    if (hash && hash !== 'indice') {
      const p = proyectos.find((x) => x.id === hash);
      if (p) router.replace(`/proyectos/${p.slug}`);
    }
  }, [proyectos, router]);

  const aplicar = (nuevoPerfil: string, nuevoTipo: string) => {
    setPerfil(nuevoPerfil);
    setTipo(nuevoTipo);
    const q = new URLSearchParams();
    if (nuevoPerfil) q.set('perfil', nuevoPerfil);
    if (nuevoTipo) q.set('tipo', nuevoTipo);
    const qs = q.toString();
    window.history.replaceState(null, '', `/proyectos${qs ? `?${qs}` : ''}#indice`);
    trackEvent('project_filter', { perfil: nuevoPerfil || 'todos', tipo: nuevoTipo || 'todos' });
  };

  const conPerfil = (p: ProyectoIndice) => perfilesDe(p.category, p.profiles);
  const filtrados = proyectos.filter((p) => (!perfil || conPerfil(p).includes(perfil)) && (!tipo || p.category === tipo));
  const destacados = proyectos.filter((p) => p.featured).slice(0, 3);

  // Solo se ofrecen filtros que tienen casos (con el otro filtro aplicado).
  const perfilesDisponibles = useMemo(
    () => PERFILES.map((x) => ({ ...x, n: proyectos.filter((p) => conPerfil(p).includes(x.id) && (!tipo || p.category === tipo)).length })).filter((x) => x.n > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [proyectos, tipo]
  );
  const tiposDisponibles = useMemo(
    () => CATEGORIAS.map((x) => ({ ...x, n: proyectos.filter((p) => p.category === x.id && (!perfil || conPerfil(p).includes(perfil))).length })).filter((x) => x.n > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [proyectos, perfil]
  );

  const perfilSel = PERFILES.find((x) => x.id === perfil);
  const tipoPrecot = perfilSel?.tipoPrecot ?? (tipo && tipo !== 'otros' ? tipo : '');
  const qConsulta = new URLSearchParams();
  if (tipoPrecot) qConsulta.set('tipo', tipoPrecot);
  if (perfil) qConsulta.set('perfil', perfil);
  const enlaceConsulta = `/precotizador${qConsulta.toString() ? `?${qConsulta}` : ''}`;

  const chip = (activo: boolean) =>
    `font-display font-semibold text-xs sm:text-sm px-4 py-2 rounded-full border transition-colors focus-visible:ring-2 focus-visible:ring-green-cta/50 ${
      activo ? 'bg-green-cta border-green-cta text-white' : 'bg-white border-carbon/15 text-carbon hover:border-green-cta'
    }`;

  return (
    <>
      {/* Encabezado */}
      <div className="relative pt-28 pb-14 sm:pt-36 sm:pb-20 bg-carbon">
        <div className="absolute inset-0 opacity-30">
          <Image src="/images/hero-1.jpg" alt="" fill sizes="100vw" className="object-cover mix-blend-overlay" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 text-center">
          <h1 className="font-display font-bold text-3xl sm:text-5xl text-white mb-4 leading-tight">
            Proyectos de arquitectura y construcción de Tekton
          </h1>
          <p className="text-white/75 text-sm sm:text-lg max-w-2xl mx-auto">
            Explora qué necesitaba resolver cada cliente, qué parte del proyecto desarrolló Tekton y cómo se documentó el resultado.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <a href="#indice" className="bg-green-cta text-white font-display font-bold text-sm px-7 py-3.5 rounded-lg hover:bg-green-arch transition-colors">
              Explorar proyectos
            </a>
            <Link href="/contacto" className="border border-white/40 text-white font-display font-semibold text-sm px-7 py-3.5 rounded-lg hover:bg-white/10 transition-colors">
              Hablar sobre mi proyecto
            </Link>
          </div>
        </div>
      </div>

      {/* Casos destacados (se eligen en /admin) */}
      {destacados.length > 0 && (
        <section className="bg-white py-12 sm:py-16" aria-labelledby="destacados">
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <h2 id="destacados" className="font-display font-bold text-xl sm:text-2xl text-carbon mb-6">Casos destacados</h2>
            <ul className={`grid grid-cols-1 gap-5 ${destacados.length === 1 ? '' : destacados.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
              {destacados.map((p) => <li key={p.id}><Tarjeta p={p} destacada /></li>)}
            </ul>
          </div>
        </section>
      )}

      {/* Índice */}
      <section id="indice" className="bg-bone py-12 sm:py-16 scroll-mt-20" aria-labelledby="indice-titulo">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <h2 id="indice-titulo" className="font-display font-bold text-xl sm:text-2xl text-carbon mb-5">Todos los proyectos</h2>

          <div className="space-y-3 mb-8">
            <fieldset>
              <legend className="text-xs font-display font-semibold uppercase tracking-wide text-titanium mb-2">¿Para quién es tu proyecto?</legend>
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={!perfil} className={chip(!perfil)} onClick={() => aplicar('', tipo)}>Todos</button>
                {perfilesDisponibles.map((x) => (
                  <button key={x.id} type="button" aria-pressed={perfil === x.id} className={chip(perfil === x.id)} onClick={() => aplicar(x.id, tipo)}>
                    {x.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-xs font-display font-semibold uppercase tracking-wide text-titanium mb-2">Tipo de proyecto</legend>
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={!tipo} className={chip(!tipo)} onClick={() => aplicar(perfil, '')}>Todos</button>
                {tiposDisponibles.map((x) => (
                  <button key={x.id} type="button" aria-pressed={tipo === x.id} className={chip(tipo === x.id)} onClick={() => aplicar(perfil, x.id)}>
                    {x.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="text-sm text-titanium" aria-live="polite">
              {filtrados.length} {filtrados.length === 1 ? 'proyecto' : 'proyectos'}
              {(perfil || tipo) && (
                <button type="button" onClick={() => aplicar('', '')} className="ml-3 text-green-arch font-semibold underline underline-offset-2">
                  Quitar filtros
                </button>
              )}
            </p>
          </div>

          {filtrados.length > 0 ? (
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filtrados.map((p) => <li key={p.id}><Tarjeta p={p} /></li>)}
            </ul>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center">
              <p className="text-carbon font-display font-semibold mb-2">Aún no publicamos un caso con esta combinación.</p>
              <p className="text-titanium text-sm mb-5">Quita un filtro o cuéntanos tu proyecto: podemos revisarlo aunque no tengamos un caso igual publicado.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button type="button" onClick={() => aplicar('', '')} className="border border-carbon/15 text-carbon font-display font-semibold text-sm px-5 py-3 rounded-lg">Ver todos</button>
                <Link href={enlaceConsulta} className="bg-green-cta text-white font-display font-bold text-sm px-5 py-3 rounded-lg">Consultar mi proyecto</Link>
              </div>
            </div>
          )}

          {/* Cierre contextual: conserva el perfil o tipo elegido */}
          {filtrados.length > 0 && (
            <div className="mt-14 bg-carbon rounded-2xl p-6 sm:p-10 text-center">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white mb-2">
                ¿Tienes un proyecto {perfilSel ? `para ${perfilSel.label.toLowerCase()}` : tipo ? labelDe(CATEGORIAS, tipo).toLowerCase() : 'parecido'}?
              </h2>
              <p className="text-white/70 text-sm mb-6 max-w-xl mx-auto">
                Responde unas preguntas y una persona de Tekton revisará tu caso contigo. La revisión inicial no tiene costo.
              </p>
              <Link href={enlaceConsulta} onClick={() => trackEvent('project_cta_click', { cta: 'cierre_indice', perfil: perfil || 'todos' })}
                className="inline-block bg-green-cta text-white font-display font-bold text-sm px-8 py-3.5 rounded-lg hover:bg-green-arch transition-colors">
                {perfilSel?.cta ?? 'Solicitar revisión inicial'}
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

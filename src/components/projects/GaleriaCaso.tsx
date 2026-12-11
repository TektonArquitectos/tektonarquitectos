'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { optimizable } from '@/lib/img';
import { tipoImagen } from '@/lib/taxonomia';
import { trackEvent } from '@/lib/analytics';
import EtiquetaImagen from './EtiquetaImagen';

/** Galería de la ficha: cada imagen lleva su etiqueta, también en la vista ampliada. */
export default function GaleriaCaso({ projectId, title, images, kinds }: {
  projectId: string; title: string; images: string[]; kinds: Record<string, string>;
}) {
  const [idx, setIdx] = useState(0);
  const [ampliada, setAmpliada] = useState(false);
  const total = images.length;
  const mover = (d: number) => setIdx((i) => (i + d + total) % total);

  useEffect(() => {
    if (!ampliada) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAmpliada(false);
      if (e.key === 'ArrowRight') mover(1);
      if (e.key === 'ArrowLeft') mover(-1);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ampliada, total]);

  const abrir = (i: number) => {
    setIdx(i);
    setAmpliada(true);
    trackEvent('evidence_open', { project_id: projectId, evidence_type: tipoImagen(images[i], kinds), position: i + 1 });
  };

  if (!total) return null;
  const actual = images[idx];

  return (
    <div>
      <button type="button" onClick={() => abrir(idx)} aria-label={`Ampliar imagen ${idx + 1} de ${total}`}
        className="relative block w-full aspect-[4/3] sm:aspect-[16/10] rounded-2xl overflow-hidden bg-carbon focus-visible:ring-4 focus-visible:ring-green-cta/50">
        <Image src={actual} alt={`${title} — imagen ${idx + 1} de ${total}`} fill priority
          sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover" unoptimized={!optimizable(actual)} />
        <EtiquetaImagen tipo={tipoImagen(actual, kinds)} className="absolute left-3 bottom-3" />
      </button>
      {total > 1 && (
        <ul className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2" aria-label="Imágenes del proyecto">
          {images.map((img, i) => (
            <li key={img}>
              <button type="button" onClick={() => setIdx(i)} aria-label={`Ver imagen ${i + 1}`} aria-current={i === idx}
                className={`relative block w-full aspect-square rounded-lg overflow-hidden ring-2 transition ${i === idx ? 'ring-green-cta' : 'ring-transparent opacity-80 hover:opacity-100'}`}>
                <Image src={img} alt="" fill sizes="120px" loading="lazy" className="object-cover" unoptimized={!optimizable(img)} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {ampliada && (
        <div role="dialog" aria-modal="true" aria-label={`Imagen ampliada de ${title}`}
          className="fixed inset-0 z-[80] bg-black/95 flex items-center justify-center" onClick={() => setAmpliada(false)}>
          <div className="relative w-full h-full max-w-6xl max-h-[90vh] m-4" onClick={(e) => e.stopPropagation()}>
            <Image src={actual} alt={`${title} — imagen ${idx + 1} de ${total}`} fill sizes="100vw" className="object-contain" unoptimized={!optimizable(actual)} />
            <EtiquetaImagen tipo={tipoImagen(actual, kinds)} className="absolute left-3 bottom-3" />
            <span className="absolute right-3 bottom-3 text-white/70 text-xs">{idx + 1} / {total}</span>
          </div>
          <button type="button" onClick={() => setAmpliada(false)} aria-label="Cerrar"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20">
            <X className="w-5 h-5" />
          </button>
          {total > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); mover(-1); }} aria-label="Imagen anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button type="button" onClick={(e) => { e.stopPropagation(); mover(1); }} aria-label="Imagen siguiente"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20">
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

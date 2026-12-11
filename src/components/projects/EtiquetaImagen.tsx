import { TIPOS_IMAGEN, ImageKind } from '@/lib/taxonomia';

/** Etiqueta visible del tipo de imagen (render, IA, fotografía de obra…). */
export default function EtiquetaImagen({ tipo, className = '' }: { tipo: ImageKind; className?: string }) {
  const label = TIPOS_IMAGEN.find((t) => t.id === tipo)?.label ?? 'Imagen ilustrativa';
  return (
    <span className={`inline-block bg-black/70 text-white text-[10px] sm:text-[11px] font-semibold px-2 py-1 rounded-md backdrop-blur-sm ${className}`}>
      {label}
    </span>
  );
}

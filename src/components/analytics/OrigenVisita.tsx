'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { registrarOrigen } from '@/lib/atribucion';

/** Guarda de dónde llegó la visita (campaña o aliado) para adjuntarlo a la solicitud. */
export default function OrigenVisita() {
  const pathname = usePathname();
  useEffect(() => { registrarOrigen(); }, [pathname]);
  return null;
}

'use client';
import { useCallback, useEffect, useState } from 'react';
import type { ModalProject, StatsUpdate } from '@/components/projects/ProjectDetailModal';

/**
 * Carga la lista de proyectos (guardada unos segundos en la CDN para que sea
 * rápida) y le pone encima los contadores al día de /api/projects/stats, que
 * nunca se guarda en caché. Así un like, comentario o compartido se ve para
 * todos aunque la lista venga de la CDN.
 */
export function useProjects(limit?: number) {
  const [projects, setProjects] = useState<ModalProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let vivo = true;
    const lista = fetch('/api/projects').then(r => r.json()).then(d => (d.projects ?? []) as ModalProject[]);
    const stats = fetch('/api/projects/stats', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => (d.stats ?? {}) as Record<string, StatsUpdate>)
      .catch(() => ({} as Record<string, StatsUpdate>));

    Promise.all([lista, stats])
      .then(([ps, st]) => {
        if (!vivo) return;
        const conStats = ps.map(p => ({ ...p, ...(st[p.id] ?? {}) }));
        setProjects(limit ? conStats.slice(0, limit) : conStats);
      })
      .catch(() => {})
      .finally(() => vivo && setLoading(false));
    return () => { vivo = false; };
  }, [limit]);

  /** Aplica a la lista los contadores que reporta el detalle del proyecto. */
  const actualizarStats = useCallback((id: string, s: StatsUpdate) => {
    setProjects(ps => ps.map(p => (p.id === id ? { ...p, ...s } : p)));
  }, []);

  return { projects, loading, actualizarStats };
}

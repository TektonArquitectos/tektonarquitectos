'use client';

// ─────────────────────────────────────────────────────────────
// Origen de la visita (campaña, aliado, página de entrada).
// Se guarda solo en el navegador y viaja con la solicitud; nunca se
// manda a analítica ni a URLs con datos personales.
// ─────────────────────────────────────────────────────────────

const PRIMERO = 'tekton_origen_primero';
const ULTIMO = 'tekton_origen_ultimo';
const CLAVES = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref', 'aliado', 'gclid', 'fbclid'];

export type Origen = Record<string, string>;

function leer(storage: Storage | undefined, key: string): Origen {
  try { return JSON.parse(storage?.getItem(key) ?? '{}'); } catch { return {}; }
}

/** Se llama en cada página: registra primer origen y última interacción conocida. */
export function registrarOrigen() {
  if (typeof window === 'undefined') return;
  const params = new URLSearchParams(window.location.search);
  const o: Origen = {};
  for (const k of CLAVES) {
    const v = params.get(k);
    if (v) o[k === 'aliado' ? 'ref' : k] = v.slice(0, 100);
  }
  const externo = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : '';
  const hayOrigen = Object.keys(o).length > 0 || externo;
  const registro: Origen = { ...o, entrada: window.location.pathname, ...(externo ? { referente: externo.slice(0, 200) } : {}), fecha: new Date().toISOString() };

  try {
    if (!localStorage.getItem(PRIMERO)) localStorage.setItem(PRIMERO, JSON.stringify(registro));
    if (hayOrigen || !sessionStorage.getItem(ULTIMO)) sessionStorage.setItem(ULTIMO, JSON.stringify(registro));
  } catch {
    // Navegación privada sin almacenamiento: no pasa nada.
  }
}

export function obtenerOrigen(): { primer_origen: Origen; ultimo_origen: Origen } {
  if (typeof window === 'undefined') return { primer_origen: {}, ultimo_origen: {} };
  return { primer_origen: leer(window.localStorage, PRIMERO), ultimo_origen: leer(window.sessionStorage, ULTIMO) };
}

export function nuevoIdEnvio(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export interface Solicitud {
  submission_id: string;
  nombre: string;
  contacto: string;
  necesidad?: string;
  perfil?: string;
  categoria?: string;
  project_id?: string;
  servicio?: string;
  formulario: string;
  detalles?: Record<string, string>;
  acepta_marketing?: boolean;
  empresa_web?: string;
}

/** Envía la solicitud. Resuelve solo cuando el servidor confirmó que quedó guardada. */
export async function enviarSolicitud(s: Solicitud): Promise<{ id: number }> {
  const res = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...s, pagina: window.location.pathname, ...obtenerOrigen() }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error(data.error || 'No pudimos guardar tu solicitud. Intenta de nuevo.');
  return { id: data.id };
}

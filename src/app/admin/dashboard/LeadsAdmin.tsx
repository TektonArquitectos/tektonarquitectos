"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, X, Trash2, Settings2, AlertTriangle } from "lucide-react";
import { ESTADOS_LEAD, PERFILES, TIPOS_EVENTO_LEAD, labelDe } from "@/lib/taxonomia";

interface Lead {
  id: number; submission_id: string; nombre: string; contacto: string; necesidad: string; perfil: string; categoria: string;
  project_id: string | null; project_title: string; servicio: string; formulario: string; pagina: string; aliado: string;
  primer_origen: Record<string, string>; ultimo_origen: Record<string, string>; detalles: Record<string, string>;
  acepta_marketing: boolean; status: string; responsable: string; siguiente_accion: string; vence: string; motivo: string;
  reactivar: string; monto_contratado: number | null; monto_cobrado: number | null; created_at: string; updated_at: string;
}
interface Evento { id: number; tipo: string; texto: string; autor: string; created_at: string; }

const hoy = () => new Date().toISOString().slice(0, 10);
const fecha = (s: string) => new Date(s).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const activo = (l: Lead) => ESTADOS_LEAD.find(e => e.id === l.status)?.activo ?? true;
const pendienteCorregir = (l: Lead) => activo(l) && (!l.siguiente_accion || !l.vence || l.vence < hoy());
const dinero = (n: number) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const campo = "w-full border border-bone bg-bone rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-cta";
const etiqueta = "text-[11px] font-display font-semibold uppercase tracking-wide text-titanium mb-1 block";

export default function LeadsAdmin({ currentEmail }: { currentEmail: string }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [admins, setAdmins] = useState<string[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [filtro, setFiltro] = useState<string>("activas");
  const [busqueda, setBusqueda] = useState("");
  const [abierto, setAbierto] = useState<number | null>(null);
  const [reglasAbiertas, setReglasAbiertas] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [r1, r2] = await Promise.all([fetch("/api/admin/leads", { cache: "no-store" }), fetch("/api/admin/admins")]);
      const d1 = await r1.json();
      if (!r1.ok) throw new Error(d1.error);
      setLeads(d1.leads ?? []);
      const d2 = await r2.json().catch(() => ({}));
      setAdmins((d2.admins ?? []).map((a: { email: string }) => a.email));
      setError("");
    } catch (e) {
      setError((e as Error).message || "No se pudieron cargar las solicitudes.");
    } finally {
      setCargando(false);
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return leads.filter(l => {
      if (filtro === "activas" && !activo(l)) return false;
      if (filtro === "sin-asignar" && (l.responsable || !activo(l))) return false;
      if (filtro === "corregir" && !pendienteCorregir(l)) return false;
      if (filtro === "mias" && l.responsable !== currentEmail) return false;
      if (ESTADOS_LEAD.some(e => e.id === filtro) && l.status !== filtro) return false;
      if (q && ![l.nombre, l.contacto, l.project_title, l.aliado, l.necesidad].join(" ").toLowerCase().includes(q)) return false;
      return true;
    });
  }, [leads, filtro, busqueda, currentEmail]);

  // Embudo: cada etapa cuenta las solicitudes que ya llegaron a ella o más lejos.
  const orden = ESTADOS_LEAD.filter(e => e.activo).map(e => e.id as string);
  const llego = (l: Lead, etapa: string) => orden.indexOf(l.status) >= orden.indexOf(etapa);
  const resumen = [
    { label: "Solicitudes", valor: String(leads.length) },
    { label: "Calificadas", valor: String(leads.filter(l => llego(l, "calificada")).length) },
    { label: "Propuestas", valor: String(leads.filter(l => llego(l, "propuesta")).length) },
    { label: "Contratadas", valor: String(leads.filter(l => llego(l, "contratada")).length) },
    { label: "Contratado", valor: dinero(leads.reduce((s, l) => s + (l.monto_contratado ?? 0), 0)) },
    { label: "Cobrado", valor: dinero(leads.reduce((s, l) => s + (l.monto_cobrado ?? 0), 0)) },
  ];
  const sinAsignar = leads.filter(l => !l.responsable && activo(l)).length;
  const porCorregir = leads.filter(pendienteCorregir).length;

  return (
    <div>
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display font-bold text-xl text-carbon">Solicitudes y seguimiento</h2>
          <p className="text-titanium text-sm mt-1">Cada consulta del sitio llega aquí con el caso que vio, su origen y un responsable.</p>
        </div>
        <button onClick={() => setReglasAbiertas(true)}
          className="flex items-center gap-1.5 text-sm font-semibold text-carbon bg-white border border-carbon/10 px-3 py-2 rounded-lg hover:bg-carbon/5 shrink-0">
          <Settings2 className="w-4 h-4" /> Asignación
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-4">
        {resumen.map(r => (
          <div key={r.label} className="bg-white rounded-xl px-3 py-2.5 border border-carbon/8">
            <p className="text-[11px] text-titanium uppercase tracking-wide">{r.label}</p>
            <p className="font-display font-bold text-lg text-carbon">{r.valor}</p>
          </div>
        ))}
      </div>

      {(sinAsignar > 0 || porCorregir > 0) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {sinAsignar > 0 && (
            <button onClick={() => setFiltro("sin-asignar")} className="flex items-center gap-1.5 text-xs font-semibold bg-gold/20 text-carbon px-3 py-1.5 rounded-full">
              <AlertTriangle className="w-3.5 h-3.5" /> {sinAsignar} pendientes de asignar
            </button>
          )}
          {porCorregir > 0 && (
            <button onClick={() => setFiltro("corregir")} className="flex items-center gap-1.5 text-xs font-semibold bg-red-100 text-red-700 px-3 py-1.5 rounded-full">
              <AlertTriangle className="w-3.5 h-3.5" /> {porCorregir} sin siguiente paso o vencidas
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <select value={filtro} onChange={e => setFiltro(e.target.value)} className={`${campo} sm:w-64 bg-white`} aria-label="Filtrar solicitudes">
          <option value="activas">Activas</option>
          <option value="mias">Asignadas a mí</option>
          <option value="sin-asignar">Pendientes de asignar</option>
          <option value="corregir">Sin siguiente paso o vencidas</option>
          <option value="todas">Todas</option>
          {ESTADOS_LEAD.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
        </select>
        <input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar por nombre, contacto, caso o aliado"
          className={`${campo} bg-white flex-1`} aria-label="Buscar" />
      </div>

      {error && <p className="text-red-700 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">{error}</p>}

      {cargando ? (
        <p className="text-center py-16 text-titanium text-sm">Cargando solicitudes…</p>
      ) : visibles.length === 0 ? (
        <p className="text-center py-16 text-titanium text-sm bg-white rounded-xl">No hay solicitudes con este filtro.</p>
      ) : (
        <ul className="space-y-2">
          {visibles.map(l => (
            <li key={l.id}>
              <button onClick={() => setAbierto(l.id)} className="w-full text-left bg-white rounded-xl border border-carbon/8 px-4 py-3 hover:border-green-cta transition-colors">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-display font-bold text-sm text-carbon">{l.nombre}</span>
                  <span className="text-xs text-titanium">{l.contacto}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide bg-carbon/8 text-carbon px-2 py-0.5 rounded-full">{labelDe(ESTADOS_LEAD, l.status)}</span>
                  {!l.responsable && activo(l) && <span className="text-[10px] font-semibold bg-gold/25 text-carbon px-2 py-0.5 rounded-full">Sin asignar</span>}
                  {pendienteCorregir(l) && <span className="text-[10px] font-semibold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Revisar siguiente paso</span>}
                  <span className="text-[11px] text-titanium ml-auto">{fecha(l.created_at)}</span>
                </div>
                <p className="text-xs text-titanium mt-1">
                  {[l.project_title && `Caso: ${l.project_title}`, l.perfil && labelDe(PERFILES, l.perfil), l.aliado && `Aliado: ${l.aliado}`,
                    l.responsable && `Responsable: ${l.responsable}`, l.siguiente_accion && `Siguiente: ${l.siguiente_accion}${l.vence ? ` (${l.vence})` : ""}`]
                    .filter(Boolean).join(" · ")}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}

      {abierto !== null && (
        <DetalleLead id={abierto} admins={admins} onClose={() => setAbierto(null)} onCambio={cargar} />
      )}
      {reglasAbiertas && <Reglas admins={admins} onClose={() => setReglasAbiertas(false)} />}
    </div>
  );
}

function DetalleLead({ id, admins, onClose, onCambio }: { id: number; admins: string[]; onClose: () => void; onCambio: () => void }) {
  const [lead, setLead] = useState<Lead | null>(null);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [f, setF] = useState<Partial<Lead>>({});
  const [guardando, setGuardando] = useState(false);
  const [msg, setMsg] = useState("");
  const [ev, setEv] = useState({ tipo: "llamada", texto: "" });

  const cargar = useCallback(async () => {
    const r = await fetch(`/api/admin/leads/${id}`, { cache: "no-store" });
    const d = await r.json();
    if (!r.ok) { setMsg(d.error); return; }
    setLead(d.lead);
    setEventos(d.eventos);
    setF({
      status: d.lead.status, responsable: d.lead.responsable, siguiente_accion: d.lead.siguiente_accion, vence: d.lead.vence,
      motivo: d.lead.motivo, reactivar: d.lead.reactivar, monto_contratado: d.lead.monto_contratado, monto_cobrado: d.lead.monto_cobrado,
      perfil: d.lead.perfil,
    });
  }, [id]);
  useEffect(() => { cargar(); }, [cargar]);

  const guardar = async () => {
    setGuardando(true);
    setMsg("");
    const r = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, monto_contratado: f.monto_contratado ?? null, monto_cobrado: f.monto_cobrado ?? null }),
    });
    const d = await r.json();
    setGuardando(false);
    if (!r.ok) { setMsg(d.error); return; }
    setMsg("Guardado.");
    cargar();
    onCambio();
  };

  const registrar = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch(`/api/admin/leads/${id}/eventos`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ev),
    });
    const d = await r.json();
    if (!r.ok) { setMsg(d.error); return; }
    setEv({ tipo: ev.tipo, texto: "" });
    cargar();
    onCambio();
  };

  const eliminar = async () => {
    if (!confirm("¿Eliminar esta solicitud y su historial? Úsalo solo para registros de prueba o duplicados. No se puede deshacer.")) return;
    await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
    onCambio();
    onClose();
  };

  const necesitaMotivo = ["pausa", "perdida", "descartada"].includes(f.status ?? "");
  const origenTxt = (o: Record<string, string>) =>
    Object.entries(o).filter(([k]) => k !== "fecha").map(([k, v]) => `${k}: ${v}`).join(" · ") || "Directo / sin datos";

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex justify-end" onClick={onClose}>
      <div className="bg-white w-full max-w-xl h-full overflow-y-auto" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Detalle de la solicitud">
        <div className="sticky top-0 bg-white border-b border-carbon/10 px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-display font-bold text-lg text-carbon">{lead?.nombre ?? "…"}</h3>
            {lead && <p className="text-xs text-titanium">Recibida {fecha(lead.created_at)} · {lead.formulario}</p>}
          </div>
          <button onClick={onClose} aria-label="Cerrar" className="w-8 h-8 rounded-full hover:bg-carbon/5 flex items-center justify-center"><X className="w-5 h-5" /></button>
        </div>

        {!lead ? (
          <div className="py-16 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-titanium" /></div>
        ) : (
          <div className="p-5 space-y-6">
            <section className="text-sm space-y-1.5">
              <p><span className="text-titanium">Contacto:</span> <span className="font-semibold">{lead.contacto}</span></p>
              {lead.project_title && <p><span className="text-titanium">Caso consultado:</span> {lead.project_title}</p>}
              {lead.necesidad && <p className="whitespace-pre-line"><span className="text-titanium">Necesidad:</span> {lead.necesidad}</p>}
              {Object.keys(lead.detalles ?? {}).length > 0 && (
                <p><span className="text-titanium">Respuestas:</span> {Object.entries(lead.detalles).map(([k, v]) => `${k}: ${v}`).join(" · ")}</p>
              )}
              <p><span className="text-titanium">Página:</span> {lead.pagina || "—"}</p>
              <p><span className="text-titanium">Primer origen:</span> {origenTxt(lead.primer_origen)}</p>
              <p><span className="text-titanium">Última interacción:</span> {origenTxt(lead.ultimo_origen)}</p>
              {lead.aliado && <p><span className="text-titanium">Aliado:</span> {lead.aliado}</p>}
              <p><span className="text-titanium">Acepta novedades:</span> {lead.acepta_marketing ? "Sí" : "No"}</p>
            </section>

            <section className="space-y-3">
              <h4 className="font-display font-bold text-sm text-carbon">Seguimiento</h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={etiqueta}>Estado</label>
                  <select className={campo} value={f.status} onChange={e => setF(x => ({ ...x, status: e.target.value }))}>
                    {ESTADOS_LEAD.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={etiqueta}>Responsable</label>
                  <select className={campo} value={f.responsable} onChange={e => setF(x => ({ ...x, responsable: e.target.value }))}>
                    <option value="">Sin asignar</option>
                    {admins.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
                <div>
                  <label className={etiqueta}>Perfil</label>
                  <select className={campo} value={f.perfil} onChange={e => setF(x => ({ ...x, perfil: e.target.value }))}>
                    <option value="">Sin definir</option>
                    {PERFILES.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={etiqueta}>Vence</label>
                  <input type="date" className={campo} value={f.vence ?? ""} onChange={e => setF(x => ({ ...x, vence: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className={etiqueta}>Siguiente paso</label>
                <input className={campo} value={f.siguiente_accion ?? ""} placeholder="p. ej. Llamar para agendar visita al terreno"
                  onChange={e => setF(x => ({ ...x, siguiente_accion: e.target.value }))} />
              </div>
              {necesitaMotivo && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2 sm:col-span-1">
                    <label className={etiqueta}>Motivo *</label>
                    <input className={campo} value={f.motivo ?? ""} onChange={e => setF(x => ({ ...x, motivo: e.target.value }))} />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className={etiqueta}>Posible reactivación</label>
                    <input type="date" className={campo} value={f.reactivar ?? ""} onChange={e => setF(x => ({ ...x, reactivar: e.target.value }))} />
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={etiqueta}>Importe contratado (MXN)</label>
                  <input type="number" min="0" className={campo} value={f.monto_contratado ?? ""}
                    onChange={e => setF(x => ({ ...x, monto_contratado: e.target.value === "" ? null : Number(e.target.value) }))} />
                </div>
                <div>
                  <label className={etiqueta}>Importe cobrado (MXN)</label>
                  <input type="number" min="0" className={campo} value={f.monto_cobrado ?? ""}
                    onChange={e => setF(x => ({ ...x, monto_cobrado: e.target.value === "" ? null : Number(e.target.value) }))} />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={guardar} disabled={guardando}
                  className="bg-green-cta text-white font-display font-bold text-sm px-5 py-2.5 rounded-lg hover:bg-green-arch disabled:opacity-50 flex items-center gap-2">
                  {guardando && <Loader2 className="w-4 h-4 animate-spin" />} Guardar cambios
                </button>
                {msg && <p className="text-xs text-titanium" role="status">{msg}</p>}
              </div>
            </section>

            <section className="space-y-3">
              <h4 className="font-display font-bold text-sm text-carbon">Registrar actividad</h4>
              <form onSubmit={registrar} className="flex flex-col sm:flex-row gap-2">
                <select className={`${campo} sm:w-40`} value={ev.tipo} onChange={e => setEv(x => ({ ...x, tipo: e.target.value }))} aria-label="Tipo de actividad">
                  {TIPOS_EVENTO_LEAD.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
                <input className={`${campo} flex-1`} value={ev.texto} onChange={e => setEv(x => ({ ...x, texto: e.target.value }))}
                  placeholder="Qué pasó y qué se acordó" aria-label="Descripción" />
                <button className="bg-carbon text-white text-sm font-semibold px-4 py-2 rounded-lg">Agregar</button>
              </form>
              <ol className="space-y-2">
                {eventos.map(e => (
                  <li key={e.id} className="text-xs bg-bone rounded-lg px-3 py-2">
                    <p className="text-titanium">{fecha(e.created_at)} · {e.tipo === "estado" ? "Cambio" : labelDe(TIPOS_EVENTO_LEAD, e.tipo)} · {e.autor}</p>
                    <p className="text-carbon mt-0.5 whitespace-pre-line">{e.texto}</p>
                  </li>
                ))}
              </ol>
            </section>

            <button onClick={eliminar} className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-800">
              <Trash2 className="w-3.5 h-3.5" /> Eliminar (solo pruebas o duplicados)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Reglas({ admins, onClose }: { admins: string[]; onClose: () => void }) {
  const [reglas, setReglas] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/admin/reglas").then(r => r.json()).then(d => setReglas(d.reglas ?? {})); }, []);
  const guardar = async () => {
    const r = await fetch("/api/admin/reglas", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reglas }) });
    setMsg(r.ok ? "Guardado. Se aplica a las solicitudes nuevas." : "No se pudo guardar.");
  };
  const filas = [...PERFILES.map(p => ({ id: p.id as string, label: p.label as string })), { id: "*", label: "Cualquier otro caso" }];
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-5" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Reglas de asignación">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold text-lg text-carbon">Asignación automática</h3>
          <button onClick={onClose} aria-label="Cerrar"><X className="w-5 h-5" /></button>
        </div>
        <p className="text-xs text-titanium mb-4">Elige quién atiende cada tipo de solicitud. Si no hay regla, queda en «Pendientes de asignar».</p>
        <div className="space-y-2">
          {filas.map(fila => (
            <div key={fila.id} className="flex items-center gap-2">
              <span className="text-sm text-carbon w-40 shrink-0">{fila.label}</span>
              <select className={campo} value={reglas[fila.id] ?? ""} onChange={e => setReglas(r => ({ ...r, [fila.id]: e.target.value }))}>
                <option value="">Sin regla</option>
                {admins.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 mt-4">
          <button onClick={guardar} className="bg-green-cta text-white font-display font-bold text-sm px-5 py-2.5 rounded-lg">Guardar</button>
          {msg && <p className="text-xs text-titanium">{msg}</p>}
        </div>
      </div>
    </div>
  );
}

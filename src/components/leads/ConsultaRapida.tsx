'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { enviarSolicitud, nuevoIdEnvio } from '@/lib/atribucion';
import { trackEvent, trackWhatsAppClick } from '@/lib/analytics';
import { enlaceWhatsApp, HORARIO, TELEFONO_PRINCIPAL } from '@/lib/negocio';
import { PERFILES } from '@/lib/taxonomia';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

interface Props {
  /** Caso desde el que llega la persona (se guarda con la solicitud). */
  proyecto?: { id: string; title: string };
  perfil?: string;
  categoria?: string;
  servicio?: string;
  formulario: string;
  titulo?: string;
  boton?: string;
}

/**
 * Contacto rápido: nombre, cómo contactarte y qué necesitas.
 * Muestra éxito solo cuando la solicitud ya quedó guardada. Si falla, conserva
 * lo escrito y permite reintentar sin crear una solicitud duplicada.
 */
export default function ConsultaRapida({ proyecto, perfil = '', categoria = '', servicio = '', formulario, titulo, boton }: Props) {
  const envioId = useRef(nuevoIdEnvio());
  const empezado = useRef(false);
  const [f, setF] = useState({
    nombre: '',
    contacto: '',
    municipio: '',
    perfil,
    necesidad: proyecto ? `Estoy consultando por un proyecto similar a «${proyecto.title}».` : '',
    marketing: false,
    trampa: '',
  });
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'error' | 'enviado'>('listo');
  const [error, setError] = useState('');

  const cambiar = (k: keyof typeof f, v: string | boolean) => {
    if (!empezado.current) {
      empezado.current = true;
      trackEvent('form_start', { form_name: formulario, project_id: proyecto?.id });
    }
    setF((x) => ({ ...x, [k]: v }));
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (estado === 'enviando') return;
    setEstado('enviando');
    setError('');
    try {
      await enviarSolicitud({
        submission_id: envioId.current,
        nombre: f.nombre,
        contacto: f.contacto,
        necesidad: f.necesidad,
        perfil: f.perfil,
        categoria,
        project_id: proyecto?.id,
        servicio,
        formulario,
        detalles: f.municipio ? { municipio: f.municipio } : {},
        acepta_marketing: f.marketing,
        empresa_web: f.trampa,
      });
      trackEvent('form_submit_success', { form_name: formulario, project_id: proyecto?.id, perfil: f.perfil });
      setEstado('enviado');
    } catch (err) {
      setError((err as Error).message);
      setEstado('error');
    }
  };

  const textoWa = proyecto
    ? `Hola, vi el caso «${proyecto.title}» en su página. Quiero revisar un proyecto similar${f.municipio ? ` en ${f.municipio}` : ''}.`
    : `Hola Tekton, acabo de dejar mis datos en su página y quiero platicar sobre mi proyecto${f.municipio ? ` en ${f.municipio}` : ''}.`;

  if (estado === 'enviado') {
    return (
      <div className="text-center py-6" role="status">
        <div className="w-12 h-12 rounded-full bg-green-cta/15 text-green-cta text-xl flex items-center justify-center mx-auto mb-3">✓</div>
        <h3 className="font-display font-bold text-lg text-carbon mb-2">Recibimos tu solicitud</h3>
        <p className="text-titanium text-sm mb-1 max-w-sm mx-auto">
          Una persona de Tekton revisará lo que escribiste y te contactará por el medio que indicaste para agendar una revisión inicial sin costo.
        </p>
        <p className="text-titanium text-xs mb-5">Horario de atención: {HORARIO}.</p>
        <a href={enlaceWhatsApp(textoWa)} target="_blank" rel="noreferrer"
          onClick={() => trackWhatsAppClick(`${formulario}_exito`, { project_id: proyecto?.id })}
          className="inline-flex items-center gap-2 bg-[#25D366] text-white font-display font-bold text-sm px-5 py-3 rounded-lg hover:bg-[#1fa854] transition-colors">
          <WhatsAppIcon className="w-4 h-4" /> Adelantar la conversación por WhatsApp
        </a>
      </div>
    );
  }

  const campo = 'w-full border border-bone bg-bone rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-green-cta focus-visible:ring-2 focus-visible:ring-green-cta/40 transition-colors font-body';
  const etiqueta = 'block font-display font-semibold text-xs text-carbon mb-1';

  return (
    <form onSubmit={enviar} className="space-y-3" noValidate={false}>
      {titulo && <h3 className="font-display font-bold text-lg text-carbon">{titulo}</h3>}
      {proyecto && (
        <p className="text-xs text-titanium bg-bone rounded-lg px-3 py-2">
          Consulta sobre: <span className="font-semibold text-carbon">{proyecto.title}</span>
        </p>
      )}
      <div>
        <label htmlFor={`${formulario}-nombre`} className={etiqueta}>Nombre *</label>
        <input id={`${formulario}-nombre`} required maxLength={80} autoComplete="name" value={f.nombre}
          onChange={(e) => cambiar('nombre', e.target.value)} className={campo} />
      </div>
      <div>
        <label htmlFor={`${formulario}-contacto`} className={etiqueta}>Teléfono, WhatsApp o correo *</label>
        <input id={`${formulario}-contacto`} required maxLength={120} autoComplete="tel" value={f.contacto}
          onChange={(e) => cambiar('contacto', e.target.value)} className={campo} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${formulario}-perfil`} className={etiqueta}>Tu proyecto es para</label>
          <select id={`${formulario}-perfil`} value={f.perfil} onChange={(e) => cambiar('perfil', e.target.value)} className={campo}>
            <option value="">Aún no lo sé</option>
            {PERFILES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`${formulario}-municipio`} className={etiqueta}>Municipio (opcional)</label>
          <input id={`${formulario}-municipio`} maxLength={80} value={f.municipio}
            onChange={(e) => cambiar('municipio', e.target.value)} className={campo} />
        </div>
      </div>
      <div>
        <label htmlFor={`${formulario}-necesidad`} className={etiqueta}>¿Qué necesitas resolver?</label>
        <textarea id={`${formulario}-necesidad`} rows={3} maxLength={2000} value={f.necesidad}
          onChange={(e) => cambiar('necesidad', e.target.value)} className={`${campo} resize-none`} />
      </div>
      {/* Campo trampa para bots: oculto para personas y lectores de pantalla. */}
      <div aria-hidden="true" className="hidden">
        <input tabIndex={-1} autoComplete="off" value={f.trampa} onChange={(e) => setF((x) => ({ ...x, trampa: e.target.value }))} name="empresa_web" />
      </div>
      <label className="flex items-start gap-2 text-xs text-titanium">
        <input type="checkbox" checked={f.marketing} onChange={(e) => cambiar('marketing', e.target.checked)} className="mt-0.5 accent-green-cta" />
        Opcional: quiero recibir novedades y casos nuevos de Tekton.
      </label>
      {estado === 'error' && (
        <p role="alert" className="text-red-700 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error} También puedes llamarnos al <a className="underline" href={TELEFONO_PRINCIPAL.href}>{TELEFONO_PRINCIPAL.visible}</a>.
        </p>
      )}
      <button type="submit" disabled={estado === 'enviando'}
        className="w-full bg-green-cta text-white font-display font-bold text-sm py-3.5 rounded-xl hover:bg-green-arch transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
        {estado === 'enviando' && <Loader2 className="w-4 h-4 animate-spin" />}
        {estado === 'error' ? 'Reintentar el envío' : boton ?? 'Solicitar revisión inicial'}
      </button>
      <p className="text-[11px] text-titanium leading-relaxed">
        Usamos tus datos solo para responder esta solicitud. Consulta el{' '}
        <Link href="/aviso-privacidad" className="text-green-arch underline">aviso de privacidad</Link>.
        La revisión inicial es una conversación sin costo; un levantamiento, estudio o anteproyecto se cotiza aparte.
      </p>
    </form>
  );
}

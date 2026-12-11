'use client';
import { useEffect, useState } from 'react';
import { Heart, Share2 } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { trackEvent, trackWhatsAppClick } from '@/lib/analytics';
import { enlaceWhatsApp, TELEFONO_PRINCIPAL } from '@/lib/negocio';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import ProjectDetailModal, { ModalProject } from './ProjectDetailModal';

/** Acciones de la ficha: WhatsApp con el caso, llamada, compartir, me gusta y comentarios. */
export default function AccionesCaso({ project, municipio }: { project: ModalProject; municipio: string }) {
  const [social, setSocial] = useState(false);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    trackEvent('project_view', { project_id: project.id, category: project.category });
  }, [project.id, project.category]);

  const textoWa = `Hola, vi el caso «${project.title}» en su página. Quiero revisar un proyecto similar${municipio ? ` en ${municipio}` : ''}.`;

  const compartir = async () => {
    const url = `${window.location.origin}/proyectos/${project.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: project.title, text: `${project.title} · Tekton Arquitectos`, url });
      else {
        await navigator.clipboard.writeText(url);
        setAviso('Enlace copiado.');
        setTimeout(() => setAviso(''), 3000);
      }
    } catch {
      return;
    }
    trackEvent('project_share', { project_id: project.id });
    fetch(`/api/projects/${project.id}/share`, { method: 'POST' }).catch(() => {});
  };

  return (
    <div className="space-y-3">
      <a href={enlaceWhatsApp(textoWa)} target="_blank" rel="noreferrer"
        onClick={() => { trackWhatsAppClick('ficha_proyecto', { project_id: project.id }); trackEvent('project_cta_click', { project_id: project.id, cta: 'whatsapp' }); }}
        className="flex items-center justify-center gap-2 w-full bg-[#25D366] text-white font-display font-bold text-sm py-3.5 rounded-xl hover:bg-[#1fa854] transition-colors">
        <WhatsAppIcon className="w-4 h-4" /> Preguntar por este caso en WhatsApp
      </a>
      <a href={TELEFONO_PRINCIPAL.href}
        onClick={() => trackEvent('project_cta_click', { project_id: project.id, cta: 'telefono' })}
        className="flex items-center justify-center w-full border border-carbon/15 text-carbon font-display font-semibold text-sm py-3 rounded-xl hover:bg-carbon/5 transition-colors">
        Llamar al {TELEFONO_PRINCIPAL.visible}
      </a>
      <div className="flex gap-2">
        <button type="button" onClick={() => setSocial(true)}
          className="flex-1 flex items-center justify-center gap-1.5 text-sm text-carbon border border-carbon/10 rounded-xl py-2.5 hover:bg-carbon/5">
          <Heart className="w-4 h-4" /> Me gusta y comentarios
        </button>
        <button type="button" onClick={compartir}
          className="flex-1 flex items-center justify-center gap-1.5 text-sm text-carbon border border-carbon/10 rounded-xl py-2.5 hover:bg-carbon/5">
          <Share2 className="w-4 h-4" /> Compartir
        </button>
      </div>
      {aviso && <p role="status" className="text-xs text-green-arch text-center">{aviso}</p>}
      <AnimatePresence>
        {social && <ProjectDetailModal project={project} onClose={() => setSocial(false)} />}
      </AnimatePresence>
    </div>
  );
}

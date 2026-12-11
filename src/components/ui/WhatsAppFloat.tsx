'use client';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { trackWhatsAppClick } from '@/lib/analytics';
import { enlaceWhatsApp } from '@/lib/negocio';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

/** Botón flotante de WhatsApp en computadora y tableta. En celular lo reemplaza MobileCtaBar. */
export default function WhatsAppFloat() {
  const [showTooltip, setShowTooltip] = useState(false);
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;

  return (
    <div className="hidden md:flex fixed bottom-7 right-7 z-40 flex-col items-end gap-2">
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity:0, y:6, scale:0.95 }}
            animate={{ opacity:1, y:0, scale:1 }}
            exit={{ opacity:0, y:6, scale:0.95 }}
            className="bg-carbon text-white text-xs font-body rounded-lg px-3 py-1.5 shadow-lg whitespace-nowrap mr-1"
          >
            Escríbenos, te respondemos en menos de 24 h hábiles
          </motion.div>
        )}
      </AnimatePresence>
      <motion.a
        href={enlaceWhatsApp()}
        target="_blank" rel="noreferrer"
        onMouseEnter={()=>setShowTooltip(true)}
        onMouseLeave={()=>setShowTooltip(false)}
        onClick={()=>trackWhatsAppClick('float_button')}
        className="wa-pulse w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg"
        whileHover={{ scale:1.1, boxShadow:'0 8px 30px rgba(37,211,102,0.55)' }}
        whileTap={{ scale:0.95 }}
        aria-label="Escribir a Tekton por WhatsApp"
      >
        <WhatsAppIcon className="w-7 h-7" />
      </motion.a>
    </div>
  );
}

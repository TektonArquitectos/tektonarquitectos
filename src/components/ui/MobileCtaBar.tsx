'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { trackWhatsAppClick } from '@/lib/analytics';
import { enlaceWhatsApp } from '@/lib/negocio';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

/**
 * Barra fija inferior en celular: las dos acciones principales siempre a la
 * mano del pulgar. En /precotizador solo muestra WhatsApp para no distraer
 * del formulario, y en /admin no aparece.
 */
export default function MobileCtaBar() {
  const pathname = usePathname() ?? '';
  if (pathname.startsWith('/admin')) return null;
  const enPrecotizador = pathname.startsWith('/precotizador');

  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur border-t border-carbon/10 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
      <div className="flex gap-2">
        <a href={enlaceWhatsApp()} target="_blank" rel="noreferrer"
          onClick={() => trackWhatsAppClick('mobile_bar')}
          className={`${enPrecotizador ? 'flex-1' : 'flex-[0.9]'} inline-flex items-center justify-center gap-2 bg-[#25D366] text-white font-display font-semibold text-sm py-3 rounded-lg active:bg-[#1fa854]`}>
          <WhatsAppIcon className="w-5 h-5" />
          WhatsApp
        </a>
        {!enPrecotizador && (
          <Link href="/precotizador"
            className="flex-1 inline-flex items-center justify-center bg-green-arch text-white font-display font-bold text-sm py-3 rounded-lg active:bg-carbon">
            Diagnóstico gratis
          </Link>
        )}
      </div>
    </div>
  );
}

'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useLanguage } from '@/lib/LanguageContext';
import ScrollReveal from '@/components/ui/ScrollReveal';

interface Item { miedo: string; respuesta: string }

/**
 * Nombra los miedos más comunes al construir (sobrecostos, resultado distinto,
 * retrasos, falta de respaldo) y responde cada uno con un paso real del proceso.
 */
export default function MiedosSection() {
  const { t } = useLanguage();
  const items: Item[] = t.miedos.items;

  return (
    <section className="bg-bone py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <ScrollReveal className="text-center mb-10 sm:mb-14 max-w-2xl mx-auto">
          <p className="font-accent text-[11px] sm:text-xs tracking-[3px] uppercase text-green-arch font-medium mb-3">{t.miedos.label}</p>
          <h2 className="font-display font-bold text-2xl sm:text-4xl text-carbon mb-3 leading-tight [text-wrap:balance]">{t.miedos.title}</h2>
          <div className="gold-divider w-16 mx-auto mb-4" />
          <p className="text-titanium text-sm sm:text-base [text-wrap:pretty]">{t.miedos.sub}</p>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {items.map((it, i) => (
            <motion.div key={it.miedo}
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }} transition={{ delay: (i % 2) * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="bg-white rounded-2xl p-5 sm:p-7 shadow-sm border border-carbon/5"
            >
              <p className="font-display font-semibold text-base sm:text-lg text-carbon/60 italic mb-3">{it.miedo}</p>
              <div className="flex gap-3">
                <span className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-green-cta/15 text-green-arch flex items-center justify-center text-sm font-bold" aria-hidden="true">✓</span>
                <p className="text-carbon text-sm sm:text-[15px] leading-relaxed">{it.respuesta}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <ScrollReveal className="text-center mt-10">
          <Link href="/precotizador"
            className="inline-flex items-center justify-center bg-green-cta text-white font-display font-bold text-[15px] px-7 py-3.5 rounded-lg hover:bg-green-arch transition-colors">
            {t.miedos.cta} →
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}

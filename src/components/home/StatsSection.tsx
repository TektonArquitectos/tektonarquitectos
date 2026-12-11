'use client';
import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/LanguageContext';
import ScrollReveal from '@/components/ui/ScrollReveal';
import Link from 'next/link';
import { CIFRAS, TESTIMONIOS } from '@/lib/negocio';

/**
 * Trayectoria y testimonios.
 * Las cifras se muestran tal cual desde el primer render (antes arrancaban en
 * «0» y solo subían con JavaScript, así que Google y quien cargara lento veía
 * «0 años / 0 proyectos»). Los testimonios solo aparecen si hay reales en
 * src/lib/negocio.ts.
 */
export default function StatsSection() {
  const { t } = useLanguage();
  if (CIFRAS.length === 0 && TESTIMONIOS.length === 0) return null;

  return (
    <section className="section-white py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <ScrollReveal className="text-center mb-12 sm:mb-16">
          <h2 className="font-display font-bold text-2xl sm:text-4xl text-carbon mb-3">{t.stats.title}</h2>
          <div className="gold-divider w-16 mx-auto mb-4" />
          <p className="text-titanium text-sm sm:text-base max-w-lg mx-auto">{t.stats.sub}</p>
        </ScrollReveal>

        {CIFRAS.length > 0 && (
          <dl className={`grid grid-cols-2 gap-8 sm:gap-10 ${CIFRAS.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            {CIFRAS.map((s, i) => (
              <motion.div key={s.etiqueta}
                initial={{ opacity: 0.001, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }} transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="text-center flex flex-col-reverse"
              >
                <dt>
                  <span className="block font-display font-semibold text-sm sm:text-base text-carbon mb-1">{s.etiqueta}</span>
                  <span className="block text-titanium text-xs sm:text-sm">{s.detalle}</span>
                </dt>
                <dd className="font-display font-bold text-3xl sm:text-5xl text-green-arch mb-2 leading-none">{s.valor}</dd>
              </motion.div>
            ))}
          </dl>
        )}

        {TESTIMONIOS.length > 0 && (
          <div className="mt-14 sm:mt-20">
            <h3 className="font-display font-bold text-xl sm:text-2xl text-carbon text-center mb-8">Lo que dicen nuestros clientes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {TESTIMONIOS.map(tm => (
                <figure key={tm.nombre + tm.proyecto} className="bg-bone rounded-2xl p-6 border border-carbon/5">
                  <blockquote className="text-carbon text-sm sm:text-[15px] leading-relaxed mb-4">“{tm.texto}”</blockquote>
                  <figcaption className="text-sm">
                    <span className="font-display font-semibold text-carbon">{tm.nombre}</span>
                    <span className="text-titanium"> · {tm.proyecto}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        <ScrollReveal className="text-center mt-12" delay={0.3}>
          <Link href="/nosotros"
            className="inline-flex items-center border border-gold text-carbon font-display font-semibold text-sm uppercase tracking-wide px-6 py-3 rounded hover:bg-gold/10 hover:border-carbon transition-colors">
            {t.stats.cta}
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}

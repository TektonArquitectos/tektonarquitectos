'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/lib/LanguageContext';
import Link from 'next/link';
import Image from 'next/image';
import { trackWhatsAppClick } from '@/lib/analytics';
import { enlaceWhatsApp, GARANTIAS_CONTACTO } from '@/lib/negocio';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

const SLIDES = [
  { img: '/images/hero-1.jpg', ken: 'ken-1' },
  { img: '/images/hero-2.jpg', ken: 'ken-2' },
  { img: '/images/hero-3.jpg', ken: 'ken-3' },
];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
});

export default function Hero() {
  const [idx, setIdx] = useState(0);
  // Solo la primera foto se descarga al abrir la página. Las otras dos se piden
  // cuando la página ya terminó de cargar, para no competir con lo que el
  // visitante ve primero.
  const [cargarResto, setCargarResto] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const activar = () => setTimeout(() => setCargarResto(true), 1500);
    if (document.readyState === 'complete') activar();
    else window.addEventListener('load', activar, { once: true });
    return () => window.removeEventListener('load', activar);
  }, []);

  useEffect(() => {
    if (!cargarResto) return;
    const iv = setInterval(() => setIdx(i => (i + 1) % SLIDES.length), 6500);
    return () => clearInterval(iv);
  }, [cargarResto]);

  return (
    <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden pt-24 pb-20 sm:pb-24 bg-carbon">
      {/* Fotos de fondo con efecto Ken Burns, servidas por el optimizador de Next
          (AVIF/WebP al tamaño de la pantalla, unos 80–100 KB en vez de varios MB) */}
      {SLIDES.map((s, i) => (i === 0 || cargarResto) && (
        <motion.div
          key={s.img}
          className="absolute inset-0 overflow-hidden"
          initial={false}
          animate={{ opacity: i === idx ? 1 : 0 }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
        >
          <div className={`absolute inset-0 ${s.ken}`}>
            <Image src={s.img} alt="" fill sizes="100vw" quality={70}
              priority={i === 0} fetchPriority={i === 0 ? 'high' : 'low'}
              className="object-cover object-center" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/55 to-black/80" />
        </motion.div>
      ))}

      {/* Contenido: ancho limitado a la pantalla para que nada se corte en celular */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-5 sm:px-8 text-center text-white">
        <motion.p {...fadeUp(0.2)}
          className="font-accent font-medium text-[11px] sm:text-xs tracking-[3px] sm:tracking-[4px] uppercase text-gold mb-4">
          {t.hero.label}
        </motion.p>

        <motion.h1 {...fadeUp(0.35)}
          className="font-display font-bold text-[1.85rem] leading-[1.12] sm:text-5xl lg:text-6xl sm:leading-[1.06] tracking-tight mb-5 [text-wrap:balance] break-words">
          {t.hero.title}
        </motion.h1>

        <motion.p {...fadeUp(0.5)}
          className="font-body text-[15px] sm:text-lg text-white/90 max-w-2xl mx-auto mb-8 [text-wrap:pretty]">
          {t.hero.sub}
        </motion.p>

        {/* Llamadas a la acción: diagnóstico (principal) y WhatsApp (vía rápida) */}
        <motion.div {...fadeUp(0.65)}
          className="flex flex-col sm:flex-row gap-3 justify-center w-full max-w-md sm:max-w-none mx-auto">
          <Link href="/precotizador"
            className="w-full sm:w-auto text-center bg-green-cta text-white font-display font-bold text-[15px] px-7 py-3.5 rounded-lg hover:bg-green-arch transition-colors shadow-lg shadow-black/20">
            {t.hero.cta1}
          </Link>
          <a href={enlaceWhatsApp()} target="_blank" rel="noreferrer"
            onClick={() => trackWhatsAppClick('hero')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border border-white/50 text-white font-display font-semibold text-[15px] px-7 py-3.5 rounded-lg hover:bg-white/20 transition-colors">
            <WhatsAppIcon className="w-5 h-5 shrink-0" />
            {t.hero.cta2}
          </a>
        </motion.div>

        {/* Garantías de contacto: quitan el riesgo de dar el primer paso */}
        <motion.ul {...fadeUp(0.8)}
          className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[12px] sm:text-[13px] text-white/85">
          {GARANTIAS_CONTACTO.map(g => (
            <li key={g} className="flex items-center gap-1.5">
              <span className="text-green-cta font-bold" aria-hidden="true">✓</span>{g}
            </li>
          ))}
        </motion.ul>

        <motion.div {...fadeUp(0.9)} className="mt-5">
          <Link href="/proyectos" className="text-sm text-white/80 underline underline-offset-4 decoration-white/40 hover:text-white">
            {t.hero.cta3}
          </Link>
        </motion.div>
      </div>

      {/* Puntos del carrusel */}
      <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => { setCargarResto(true); setIdx(i); }} aria-label={`Imagen ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${i === idx ? 'w-6 h-1.5 bg-gold' : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/70'}`}
          />
        ))}
      </div>
    </section>
  );
}

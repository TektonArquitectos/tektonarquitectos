'use client';
import Hero from '@/components/home/Hero';
import MiedosSection from '@/components/home/MiedosSection';
import QuienesSomosVideo from '@/components/home/QuienesSomosVideo';
import ProjectCarousel from '@/components/home/ProjectCarousel';
import ProcessSection from '@/components/home/ProcessSection';
import StatsSection from '@/components/home/StatsSection';
import PrecotSection from '@/components/home/PrecotSection';
import CtaSection from '@/components/home/CtaSection';

/**
 * Orden pensado como una conversación con el cliente:
 * 1. Promesa y acción (Hero)  2. «Entendemos lo que te preocupa» (Miedos)
 * 3. Prueba: proyectos  4. Cómo trabajamos (Proceso)  5. Trayectoria
 * 6. Quiénes somos  7. Diagnóstico gratuito  8. Cierre con WhatsApp
 */
export default function HomePageClient() {
  return (
    <>
      <Hero />
      <MiedosSection />
      <ProjectCarousel />
      <ProcessSection />
      <StatsSection />
      <QuienesSomosVideo />
      <PrecotSection />
      <CtaSection />
    </>
  );
}

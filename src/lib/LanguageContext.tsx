'use client';
import { createContext, useContext, ReactNode } from 'react';
import { translations } from '@/lib/translations';

export type Lang = 'es' | 'en';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type T = any;

interface LangCtx {
  lang: Lang;
  t: T;
}

const LanguageContext = createContext<LangCtx>({
  lang: 'es',
  t: translations.es,
});

/**
 * El sitio se muestra siempre en español. Antes se cambiaba a inglés si el
 * navegador estaba en inglés, y eso dejaba páginas a medio traducir (por
 * ejemplo el precotizador, con preguntas en inglés y botones en español).
 * Los textos en inglés se conservan en translations.ts por si algún día se
 * publica una versión en inglés con su propia URL.
 */
export function LanguageProvider({ children }: { children: ReactNode }) {
  return (
    <LanguageContext.Provider value={{ lang: 'es', t: translations.es }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);

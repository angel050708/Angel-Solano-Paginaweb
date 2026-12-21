"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { contentByLanguage, languagePath, type Language } from "./languages";

type LanguageContextValue = { language: Language; toggleLanguage: () => void };

const LanguageContext = createContext<LanguageContextValue | null>(null);

type LanguageProviderProps = { initialLanguage: Language; children: ReactNode };

/**
 * Cambia los textos sin recargar, para no perder el punto del recorrido ni reiniciar la escena.
 * La dirección pasa a `/` o `/en/`, que también existen como páginas propias.
 */
export function LanguageProvider({ initialLanguage, children }: LanguageProviderProps) {
  const [language, setLanguage] = useState(initialLanguage);

  const toggleLanguage = useCallback(() => {
    const next = language === "es" ? "en" : "es";
    setLanguage(next);
    window.history.replaceState(null, "", languagePath[next] + window.location.hash);
  }, [language]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = contentByLanguage[language].meta.title;
  }, [language]);

  const value = useMemo(() => ({ language, toggleLanguage }), [language, toggleLanguage]);
  return <LanguageContext value={value}>{children}</LanguageContext>;
}

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage necesita un LanguageProvider");
  return value;
}

export const useContent = () => contentByLanguage[useLanguage().language];

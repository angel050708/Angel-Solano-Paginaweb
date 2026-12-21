import type { Metadata } from "next";
import { Familjen_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { contentByLanguage, languagePath, type Language } from "@/content/languages";
import "@/portfolio/base.css";

const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-familjen", display: "swap" });

/** Documento común. Cada idioma tiene su propio layout raíz para que `lang` salga bien en el HTML. */
export function SiteDocument({ language, children }: { language: Language; children: ReactNode }) {
  return (
    <html lang={language} className={familjen.variable}>
      <body>{children}</body>
    </html>
  );
}

export function siteMetadata(language: Language): Metadata {
  const { title, description } = contentByLanguage[language].meta;
  return { title, description, alternates: { canonical: languagePath[language], languages: languagePath } };
}

import { useContent, useLanguage } from "@/content/language";
import type { Language } from "@/content/languages";
import styles from "./portfolio.module.css";

const LANGUAGES: Language[] = ["es", "en"];

/** Muestra los dos idiomas y subraya el activo, para que se entienda sin leer nada más. */
export function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();
  const { switchLanguage } = useContent().ui;
  return (
    <button type="button" className={styles.languageToggle} onClick={toggleLanguage}>
      {LANGUAGES.map((option) => (
        <span key={option} className={styles.languageOption} data-current={option === language}>
          {option.toUpperCase()}
        </span>
      ))}
      <span className={styles.srOnly} lang={language === "es" ? "en" : "es"}>
        {switchLanguage}
      </span>
    </button>
  );
}

import { en } from "./en";
import { es, type Content } from "./es";

export type Language = "es" | "en";

export const contentByLanguage: Record<Language, Content> = { es, en };

export const languagePath: Record<Language, string> = { es: "/", en: "/en/" };

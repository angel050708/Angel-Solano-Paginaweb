/** Datos que no cambian con el idioma. Los textos están en `es.ts` y `en.ts`. */

export const person = {
  name: "Angel Solano",
  fullName: "Angel Alfredo Solano Juarez",
  motto: "I make it happen.",
};

export type ContactId = "github" | "email" | "linkedin";

type ContactLink = { label: string; href: string };

/**
 * Para publicar el correo o LinkedIn, cambia `null` por el dato:
 *   email: { label: "nombre@dominio.com", href: "mailto:nombre@dominio.com" }
 *   linkedin: { label: "linkedin.com/in/usuario", href: "https://www.linkedin.com/in/usuario" }
 * Mientras sea `null`, la página lo muestra como "Próximamente".
 */
export const contactLinks: Record<ContactId, ContactLink | null> = {
  github: { label: "github.com/angel050708", href: "https://github.com/angel050708" },
  email: null,
  linkedin: null,
};

export type ProjectId = "tienda" | "social" | "roomify" | "linea" | "flota" | "academico";

export type ProjectFacts = {
  id: ProjectId;
  stack: string[];
  underConstruction?: boolean;
  repo?: string;
  demo?: string;
};

/** En el orden en que se visitan los cuartos. */
export const projects: ProjectFacts[] = [
  {
    id: "tienda",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind"],
    demo: "https://sportesntls.com/",
  },
  {
    id: "social",
    stack: ["React", "Express", "PostgreSQL", "WebSockets"],
    repo: "https://github.com/angel050708/SocialMediaSite",
  },
  {
    id: "roomify",
    stack: ["React Router", "TypeScript", "Tailwind", "Puter"],
    repo: "https://github.com/angel050708/AppArquitectura",
  },
  {
    id: "linea",
    stack: ["Python", "LightGBM", "FastAPI", "PostgreSQL", "Next.js"],
    demo: "https://linea-justa-demo.207-244-239-52.sslip.io/",
    repo: "https://github.com/angel050708/linea-justa",
  },
  {
    id: "flota",
    stack: ["Next.js", "PostgreSQL", "Prisma", "MapLibre", "React Native"],
    demo: "https://tracking.207-244-239-52.sslip.io/",
    repo: "https://github.com/angel050708/TRACKING-SITE",
  },
  {
    id: "academico",
    stack: ["Next.js", "PostgreSQL", "Prisma", "Redis", "Docker"],
    underConstruction: true,
    demo: "https://www.guerreroacademy.com/",
  },
];

/** En orden: interfaz, servidor, datos, otros lenguajes y herramientas. Cada una lleva su logo en `techIcons.ts`. */
export const technologies = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Tailwind",
  "Bootstrap",
  "Node.js",
  "Express",
  "NestJS",
  "PHP",
  "FastAPI",
  "PostgreSQL",
  "MySQL",
  "SQL Server",
  "SQLite",
  "Prisma",
  "Python",
  "NumPy",
  "LightGBM",
  "C++",
  "Flutter",
  "Git",
  "GitHub",
  "Docker",
  "Claude Code",
] as const;

export type Technology = (typeof technologies)[number];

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

export type ProjectId = "roomify" | "social" | "mensajes" | "elecciones" | "flota" | "academico";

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
    id: "roomify",
    stack: ["React Router", "TypeScript", "Tailwind", "Puter"],
    repo: "https://github.com/angel050708/AppArquitectura",
  },
  {
    id: "social",
    stack: ["React", "Express", "PostgreSQL", "WebSockets"],
    repo: "https://github.com/angel050708/SocialMediaSite",
  },
  {
    id: "mensajes",
    stack: ["React", "Express", "PostgreSQL", "JWT"],
    repo: "https://github.com/angel050708/Message-App-Angel",
  },
  {
    id: "elecciones",
    stack: ["PHP", "MySQL"],
    repo: "https://github.com/angel050708/Pagina-Web-EleccionesHN",
  },
  {
    id: "flota",
    stack: ["Next.js", "Redux Toolkit", "Leaflet", "Vitest"],
    underConstruction: true,
    repo: "https://github.com/angel050708/TRACKING-SITE",
  },
  {
    id: "academico",
    stack: ["Next.js", "PostgreSQL", "Prisma", "Redis", "Docker"],
    underConstruction: true,
  },
];

export type StackGroupId = "interface" | "server" | "data" | "tools" | "basics";

/** Cada nombre debe tener su trazo en `techIcons.ts`. */
export const stackGroups: { id: StackGroupId; technologies: string[] }[] = [
  {
    id: "interface",
    technologies: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind", "Bootstrap"],
  },
  { id: "server", technologies: ["Node.js", "Express", "NestJS", "PHP"] },
  { id: "data", technologies: ["PostgreSQL", "MySQL", "SQL Server", "SQLite", "Prisma"] },
  { id: "tools", technologies: ["Git", "GitHub", "Docker", "Claude Code"] },
  { id: "basics", technologies: ["Python", "C++", "Angular", "Flutter"] },
];

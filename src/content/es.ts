import type { ContactId, ProjectId } from "./facts";

type TitledText = { title: string; text: string };

/** Forma que deben cumplir todos los idiomas. */
export type Content = {
  meta: { title: string; description: string };
  role: string;
  location: string;
  intro: string;
  description: string;
  services: { title: string; items: TitledText[] };
  /** `status` aclara qué parte sigue en obra cuando no es el proyecto entero. */
  projects: Record<ProjectId, { name: string; summary: string; status?: string }>;
  about: { title: string; paragraphs: string[]; languages: string[] };
  stack: { title: string; navLabel: string };
  workStyle: { title: string; items: TitledText[] };
  contact: { title: string; labels: Record<ContactId, string>; comingSoon: string };
  ui: {
    switchLanguage: string;
    siteNavigation: string;
    home: string;
    backToStart: string;
    projects: string;
    showPlan: string;
    showModel: string;
    planNavigation: string;
    houseNavigation: string;
    underConstruction: string;
    technologies: string;
    languages: string;
    viewCode: string;
    viewDemo: string;
  };
};

export const es: Content = {
  meta: {
    title: "Angel Solano, desarrollador full stack junior",
    description:
      "Portafolio de Angel Solano, estudiante de Ingeniería en Informática en Honduras. Páginas web y aplicaciones completas, de la base de datos a la pantalla.",
  },
  role: "Desarrollador full stack junior",
  location: "Tegucigalpa, Honduras",
  intro:
    "Estudio Ingeniería en Informática, Desarrollador full stack junior, aplicaciones web completas, de la base de datos a la pantalla.",
  description:
    "Hago páginas web y aplicaciones con cuentas de usuario, paneles de administración y datos en tiempo real. Trabajo sobre todo con TypeScript/JavaScript, React, Next.js y PostgreSQL. También doy soporte técnico en áreas de IT.",
  services: {
    title: "Lo que hago",
    items: [
      {
        title: "Páginas web",
        text: "Sitios informativos y de presentación, con diseño responsive y optimización SEO.",
      },
      {
        title: "Aplicaciones web",
        text: "Portales, paneles de administración y sistemas de gestión con usuarios, permisos, bases de datos y aplicaciones ecommerce.",
      },
      {
        title: "Soporte técnico",
        text: "Diagnóstico y reparación de equipos, configuración de dispositivos y asistencia remota.",
      },
    ],
  },
  projects: {
    tienda: {
      name: "Sport ESNTLS",
      summary:
        "Tienda en línea para un negocio de ropa deportiva. El cliente busca, filtra por talla o color y arma su carrito; el servidor recalcula los precios y el pedido se cierra por WhatsApp. Un panel con doble factor maneja productos, inventario y la carga desde Excel.",
    },
    roomify: {
      name: "Roomify",
      summary:
        "Convierte un plano 2D en una vista 3D fotorrealista con inteligencia artificial. Las instrucciones al modelo cuidan la geometría de paredes, puertas y muebles, y el resultado se compara con el original en un control deslizante. Todo queda guardado en la nube con Puter.",
    },
    social: {
      name: "SocialMediaSite",
      summary:
        "Red social completa, desde el registro hasta las notificaciones. Las sesiones se guardan en PostgreSQL, las solicitudes de seguimiento se aceptan o se rechazan, y los avisos de me gusta y comentarios llegan al instante con Socket.IO, sin recargar la página.",
    },
    linea: {
      name: "Línea Justa",
      summary:
        "Proyecta partidos de la NBA con machine learning y estadística. Modelos LightGBM estiman los minutos y números de cada jugador, una distribución binomial negativa los convierte en probabilidades, y el precio justo combina el modelo con el mercado. También sigue los partidos en vivo.",
    },
    flota: {
      name: "Vehicle Tracker",
      summary:
        "Muestra en un mapa dónde está cada vehículo y qué camino hizo. Los teléfonos envían su posición a una API, un motor de reglas la convierte en viajes, geocercas y alertas, y las pantallas se actualizan solas con Server-Sent Events. La demo usa vehículos simulados.",
    },
    academico: {
      name: "Guerrero Academy",
      status: "Portal en construcción",
      summary:
        "Página web ya publicada y portal académico en desarrollo para una academia de San Pedro Sula. El portal separa a dirección, docentes y familias por roles, refuerza los permisos desde la base de datos y procesa tareas en segundo plano.",
    },
  },
  about: {
    title: "Sobre mí",
    paragraphs: [
      "Estoy en tercer año de Ingeniería en Informática en CEUTEC, becado. Trabajo como full stack developer junior en INVTECH, en San Pedro Sula, Honduras: doy soporte IT y creo páginas web, aprendiendo en el trayecto.",
      "Trabajo con SQL Server, PostgreSQL y MySQL, enfocado en mi carrera como full stack developer.",
    ],
    languages: ["Español nativo", "Inglés avanzado"],
  },
  stack: {
    title: "Stack con el que trabajo",
    navLabel: "Stack",
  },
  workStyle: {
    title: "Cómo trabajo",
    items: [
      { title: "Responsabilidad", text: "Cumplo cada tarea en orden y forma." },
      { title: "Aprendizaje rápido", text: "Me adapto a entornos nuevos en poco tiempo." },
      { title: "Proactividad", text: "Mantengo orden en mis proyectos y me ofrezco a ayudar." },
      { title: "Resolución de problemas", text: "Busco una solución efectiva y la aplico pronto." },
      { title: "Pensamiento lógico", text: "Analizo cada situación sin apresurarme." },
      { title: "Calma bajo presión", text: "Mantengo la compostura y cuido el resultado." },
      { title: "Comunicación clara", text: "Me expreso según la situación y el contexto." },
    ],
  },
  contact: {
    title: "Contacto",
    labels: { github: "GitHub", email: "Correo", linkedin: "LinkedIn" },
    comingSoon: "Próximamente",
  },
  ui: {
    switchLanguage: "Switch to English",
    siteNavigation: "Navegación principal",
    home: "Inicio",
    backToStart: "Volver al inicio",
    projects: "Proyectos",
    showPlan: "Ver plano",
    showModel: "Ver en 3D",
    planNavigation: "Secciones en el plano",
    houseNavigation: "Cuartos de la casa",
    underConstruction: "En construcción",
    technologies: "Tecnologías",
    languages: "Idiomas",
    viewCode: "Ver código",
    viewDemo: "Ver sitio",
  },
};

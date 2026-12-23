import type { Content } from "./es";

export const en: Content = {
  meta: {
    title: "Angel Solano, junior full stack developer",
    description:
      "Portfolio of Angel Solano, a computer engineering student in Honduras. Websites and complete web applications, from the database to the screen.",
  },
  role: "Junior full stack developer",
  location: "Tegucigalpa, Honduras",
  intro:
    "Computer engineering student and junior full stack developer. Complete web applications, from the database to the screen.",
  description:
    "I make websites and applications with user accounts, admin panels and real-time data. I work mostly with TypeScript/JavaScript, React, Next.js and PostgreSQL. I also provide technical support in IT.",
  services: {
    title: "What I do",
    items: [
      {
        title: "Websites",
        text: "Informational and presentation sites, with responsive design and SEO optimization.",
      },
      {
        title: "Web applications",
        text: "Portals, admin panels and management systems with users, permissions and databases, plus ecommerce applications.",
      },
      {
        title: "Technical support",
        text: "Diagnosing and repairing computers, setting up devices and helping remotely.",
      },
    ],
  },
  projects: {
    tienda: {
      name: "Sport ESNTLS",
      summary:
        "An online store for a sportswear business, with a cart and orders over WhatsApp. Its admin panel manages products, inventory and orders.",
    },
    roomify: {
      name: "Roomify",
      summary: "Upload a 2D floor plan and AI returns the space in 3D, with a before and after comparison.",
    },
    social: {
      name: "SocialMediaSite",
      summary: "A social network with followers, posts and real-time notifications.",
    },
    linea: {
      name: "Línea Justa",
      summary:
        "Projects NBA games with machine learning and statistics: it works out the probability and fair price of each play, and follows games live.",
    },
    flota: {
      name: "Vehicle Tracker",
      summary: "A dashboard for following a fleet of vehicles on the map.",
    },
    academico: {
      name: "Guerrero Academy",
      status: "Portal under construction",
      summary:
        "An academy's website, already live, and its academic portal: one place for administrators, teachers and families.",
    },
  },
  about: {
    title: "About me",
    paragraphs: [
      "I am a third-year computer engineering student at CEUTEC, on a scholarship. I work as a junior full stack developer at INVTECH in San Pedro Sula, Honduras, providing IT support and building websites, learning along the way.",
      "I work with SQL Server, PostgreSQL and MySQL, focused on my career as a full stack developer.",
    ],
    languages: ["Native Spanish", "Advanced English"],
  },
  stack: {
    title: "Stack I work with",
    navLabel: "Stack",
  },
  workStyle: {
    title: "How I work",
    items: [
      { title: "Responsibility", text: "I complete every task properly and in order." },
      { title: "Fast learning", text: "I adapt to new environments in little time." },
      { title: "Initiative", text: "I keep my projects organized and offer to help." },
      { title: "Problem solving", text: "I look for an effective solution and apply it soon." },
      { title: "Logical thinking", text: "I analyze each situation without rushing." },
      { title: "Calm under pressure", text: "I stay composed and take care of the result." },
      { title: "Clear communication", text: "I adjust how I speak to the situation and context." },
    ],
  },
  contact: {
    title: "Contact",
    labels: { github: "GitHub", email: "Email", linkedin: "LinkedIn" },
    comingSoon: "Coming soon",
  },
  ui: {
    switchLanguage: "Cambiar a español",
    siteNavigation: "Main navigation",
    home: "Home",
    backToStart: "Back to the start",
    projects: "Projects",
    showPlan: "View plan",
    showModel: "View in 3D",
    planNavigation: "Sections on the plan",
    houseNavigation: "Rooms of the house",
    underConstruction: "Under construction",
    technologies: "Technologies",
    languages: "Languages",
    viewCode: "View code",
    viewDemo: "Visit site",
  },
};

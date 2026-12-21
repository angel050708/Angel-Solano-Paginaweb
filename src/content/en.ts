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
    "I study computer engineering and build complete web applications, from the database to the screen.",
  description:
    "I make websites and applications with user accounts, admin panels and real-time data. I work mostly with TypeScript, React, Next.js and PostgreSQL. I also provide technical support, on site and remotely.",
  services: {
    title: "What I do",
    items: [
      {
        title: "Websites",
        text: "Informational and presentation sites that load fast and work well on a phone.",
      },
      {
        title: "Web applications",
        text: "Portals, admin panels and management systems with users, permissions and a database.",
      },
      {
        title: "Technical support",
        text: "Diagnosing and repairing computers, setting up devices and helping remotely.",
      },
    ],
  },
  projects: {
    roomify: {
      name: "Roomify",
      summary: "Upload a 2D floor plan and AI returns the space in 3D, with a before and after comparison.",
    },
    social: {
      name: "SocialMediaSite",
      summary: "A social network with followers, posts and real-time notifications.",
    },
    mensajes: {
      name: "Message App",
      summary: "Direct and group chats, with images, friends and an unread counter.",
    },
    elecciones: {
      name: "Elecciones HN",
      summary:
        "A practice voting site about Honduras 2025: accounts, ballots, statistics and an admin panel.",
    },
    flota: {
      name: "Vehicle Tracker",
      summary: "A dashboard for following a fleet of vehicles on the map.",
    },
    academico: {
      name: "Academic portal",
      summary: "One place for the administrators, teachers and families of an academy.",
    },
  },
  about: {
    title: "About me",
    paragraphs: [
      "I am a third-year computer engineering student at CEUTEC, on a scholarship. I learn by building: every project on this page taught me something I did not know how to do.",
      "I also provide technical support and work with SQL in point-of-sale systems. I want to make my career in software development.",
    ],
    languages: ["Native Spanish", "Advanced English"],
  },
  stack: {
    title: "Tech stack",
    groups: {
      interface: "Interface",
      server: "Server",
      data: "Data",
      tools: "Tools",
      basics: "Basic level",
    },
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
    showPlan: "View plan",
    showModel: "View in 3D",
    planNavigation: "Sections on the plan",
    houseNavigation: "Rooms of the house",
    underConstruction: "Under construction",
    technologies: "Technologies",
    languages: "Languages",
    viewCode: "View code",
    viewDemo: "View demo",
  },
};

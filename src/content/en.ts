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
        "An online store for a sportswear business. Customers search, filter by size or color and fill a cart; the server recalculates prices and the order closes over WhatsApp. An admin panel with two-factor login handles products, inventory and Excel imports.",
    },
    roomify: {
      name: "Roomify",
      summary:
        "Turns a 2D floor plan into a photorealistic 3D view with artificial intelligence. The model's instructions protect the geometry of walls, doors and furniture, and a slider compares the result with the original. Everything is saved in the cloud with Puter.",
    },
    social: {
      name: "SocialMediaSite",
      summary:
        "A complete social network, from sign-up to notifications. Sessions are stored in PostgreSQL, follow requests can be accepted or declined, and alerts for likes and comments arrive instantly through Socket.IO, without reloading the page.",
    },
    linea: {
      name: "Línea Justa",
      summary:
        "Projects NBA games with machine learning and statistics. LightGBM models estimate each player's minutes and numbers, a negative binomial distribution turns them into probabilities, and the fair price blends the model with the market. It also follows games live.",
    },
    flota: {
      name: "Vehicle Tracker",
      summary:
        "Shows where each vehicle is on a map and the route it took. Phones send their position to an API, a rules engine turns it into trips, geofences and alerts, and screens update on their own through Server-Sent Events. The demo uses simulated vehicles.",
    },
    academico: {
      name: "Guerrero Academy",
      status: "Portal under construction",
      summary:
        "A live website and an academic portal in development for an academy in San Pedro Sula. The portal separates administrators, teachers and families by role, reinforces permissions from the database and processes tasks in the background.",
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

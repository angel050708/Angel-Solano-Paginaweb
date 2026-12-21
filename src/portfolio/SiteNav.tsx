import { projects } from "@/content/facts";
import { useContent } from "@/content/language";
import type { StopId } from "./journey/shots";
import styles from "./portfolio.module.css";

const projectStops: StopId[] = projects.map(({ id }) => id);

/** Accesos directos. En pantallas angostas solo están en la portada; después guía el miniplano. */
export function SiteNav({ stop }: { stop: StopId }) {
  const { about, contact, stack, ui } = useContent();
  const links: { anchor: string; label: string; stops: StopId[] }[] = [
    { anchor: "inicio", label: ui.home, stops: ["lamina", "casa"] },
    { anchor: projects[0].id, label: ui.projects, stops: projectStops },
    { anchor: "stack", label: stack.navLabel, stops: ["leyenda"] },
    { anchor: "patio", label: about.title, stops: ["patio"] },
    { anchor: "contacto", label: contact.title, stops: ["noche"] },
  ];
  return (
    <nav className={styles.siteNav} aria-label={ui.siteNavigation} data-at-cover={stop === "lamina"}>
      {links.map(({ anchor, label, stops }) => (
        <a key={anchor} href={`#${anchor}`} aria-current={stops.includes(stop) ? "location" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}

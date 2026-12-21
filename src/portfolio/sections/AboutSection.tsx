import { useContent } from "@/content/language";
import { roomById } from "../house/plan";
import { PlanDrawing } from "../plan2d/PlanDrawing";
import styles from "./sections.module.css";

/** El patio: la entrada de la casa y la presentación de su dueño. */
export function AboutSection({ showDrawing }: { showDrawing: boolean }) {
  const { about, ui } = useContent();
  const { x0, z0, x1, z1 } = roomById("patio").bounds;
  return (
    <section id="patio" className={styles.stop} data-stop="patio" data-side="left" tabIndex={-1}>
      <article className={styles.annotation} data-text>
        <h2 className={styles.title} data-leader>
          {about.title}
        </h2>
        {about.paragraphs.map((paragraph) => (
          <p key={paragraph} className={styles.summary}>
            {paragraph}
          </p>
        ))}
        <ul className={styles.stack} aria-label={ui.languages}>
          {about.languages.map((language) => (
            <li key={language}>{language}</li>
          ))}
        </ul>
      </article>
      {showDrawing && (
        <div className={styles.figure}>
          <PlanDrawing view={{ x0: x0 - 0.4, z0: z0 - 0.4, x1: x1 + 0.4, z1: z1 + 0.4 }} colored={["patio"]} />
        </div>
      )}
    </section>
  );
}

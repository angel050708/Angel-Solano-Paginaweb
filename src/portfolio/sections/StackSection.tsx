import { technologies } from "@/content/facts";
import { useContent } from "@/content/language";
import { techIcons } from "@/content/techIcons";
import { WHOLE_PLAN } from "../house/plan";
import { PlanDrawing } from "../plan2d/PlanDrawing";
import styles from "./sections.module.css";

/** Todas las tecnologías juntas, frente al plano de noche. */
export function StackSection({ showDrawing }: { showDrawing: boolean }) {
  const { stack } = useContent();
  return (
    <section id="stack" className={styles.stop} data-stop="leyenda" data-side="left" data-dense tabIndex={-1}>
      <div className={styles.annotation} data-text>
        <h2 className={styles.title}>{stack.title}</h2>
        <p className={styles.summary}>{stack.intro}</p>
        <ul className={styles.technologies}>
          {technologies.map((technology) => {
            const { path, color } = techIcons[technology];
            return (
              <li key={technology}>
                <svg viewBox="0 0 24 24" fill={color} aria-hidden="true">
                  <path d={path} />
                </svg>
                {technology}
              </li>
            );
          })}
        </ul>
      </div>
      {showDrawing && (
        <div className={styles.figure}>
          <PlanDrawing view={WHOLE_PLAN} />
        </div>
      )}
    </section>
  );
}

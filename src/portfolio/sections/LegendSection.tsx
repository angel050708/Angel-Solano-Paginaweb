import type { ReactNode } from "react";
import { stackGroups, type StackGroupId } from "@/content/facts";
import { useContent } from "@/content/language";
import { techIcons } from "@/content/techIcons";
import { PlanDrawing } from "../plan2d/PlanDrawing";
import { WHOLE_PLAN } from "../house/plan";
import styles from "./sections.module.css";

const STROKE = 2;

/** Ventana, muro, cimientos, puerta y obra por levantar: cada grupo es una pieza de la casa. */
const symbols: Record<StackGroupId, ReactNode> = {
  interface: (
    <>
      <path d="M1 7h10v14H1zM61 7h10v14H61z" fill="currentColor" />
      <path d="M11 7h50M11 14h50M11 21h50" />
    </>
  ),
  server: <path d="M1 7h70v14H1z" fill="currentColor" />,
  data: (
    <>
      <path d="M1 5h70v18H1z" strokeDasharray="6 4" />
      <path d="M12 9h10v10H12zM31 9h10v10H31zM50 9h10v10H50z" fill="currentColor" />
    </>
  ),
  tools: (
    <>
      <path d="M1 21h14v6H1zM57 21h14v6H57z" fill="currentColor" />
      <path d="M57 21V1M57 1C35 1 22 9 15 21" />
    </>
  ),
  basics: <path d="M1 7h70v14H1z" strokeDasharray="6 4" />,
};

/** La simbología del plano, usada como lista de tecnologías. */
export function LegendSection({ showDrawing }: { showDrawing: boolean }) {
  const { stack } = useContent();
  return (
    <section id="leyenda" className={styles.stop} data-stop="leyenda" data-side="left" data-dense tabIndex={-1}>
      <div className={styles.annotation} data-text>
        <h2 className={styles.title}>{stack.title}</h2>
        <dl className={styles.legend}>
          {stackGroups.map(({ id, technologies }) => (
            <div key={id}>
              <svg viewBox="0 0 72 28" fill="none" stroke="currentColor" strokeWidth={STROKE} aria-hidden="true">
                {symbols[id]}
              </svg>
              <dt>{stack.groups[id]}</dt>
              <dd>
                <ul className={styles.technologies}>
                  {technologies.map((technology) => (
                    <li key={technology}>
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d={techIcons[technology]} />
                      </svg>
                      {technology}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
      {showDrawing && (
        <div className={styles.figure}>
          <PlanDrawing view={WHOLE_PLAN} />
        </div>
      )}
    </section>
  );
}

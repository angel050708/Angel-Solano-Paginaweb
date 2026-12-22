import type { ProjectFacts } from "@/content/facts";
import { useContent } from "@/content/language";
import { roomById, type Rect } from "../house/plan";
import { ExternalLink } from "./ExternalLink";
import { PlanDrawing } from "../plan2d/PlanDrawing";
import styles from "./sections.module.css";

type ProjectSectionProps = { project: ProjectFacts; side: "left" | "right"; showDrawing: boolean };

const FIGURE_MARGIN = 0.45;

function figureView({ x0, z0, x1, z1 }: Rect): Rect {
  return { x0: x0 - FIGURE_MARGIN, z0: z0 - FIGURE_MARGIN, x1: x1 + FIGURE_MARGIN, z1: z1 + FIGURE_MARGIN };
}

/** Anotación del plano: el título lleva la línea guía que termina en su cuarto. */
export function ProjectSection({ project, side, showDrawing }: ProjectSectionProps) {
  const { id, stack, underConstruction, repo, demo } = project;
  const { projects, ui } = useContent();
  const { name, summary, status = ui.underConstruction } = projects[id];
  return (
    <section id={id} className={styles.stop} data-stop={id} data-side={side} tabIndex={-1}>
      <article className={styles.annotation} data-text>
        <h2 className={styles.title} data-leader>
          {name}
        </h2>
        {underConstruction && <p className={styles.status}>{status}</p>}
        <p className={styles.summary}>{summary}</p>
        <ul className={styles.stack} aria-label={ui.technologies}>
          {stack.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
        {(repo || demo) && (
          <p className={styles.links}>
            {demo && <ExternalLink href={demo}>{ui.viewDemo}</ExternalLink>}
            {repo && <ExternalLink href={repo}>{ui.viewCode}</ExternalLink>}
          </p>
        )}
      </article>
      {showDrawing && (
        <div className={styles.figure}>
          <PlanDrawing view={figureView(roomById(id).bounds)} colored={[id]} />
        </div>
      )}
    </section>
  );
}

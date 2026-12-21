import { useContent } from "@/content/language";
import styles from "./sections.module.css";

/** Las notas generales de la lámina: cómo trabaja quien la firma. */
export function WorkStyleSection() {
  const { workStyle } = useContent();
  return (
    <section
      id="notas"
      className={styles.stop}
      data-stop="notas"
      data-side="right"
      data-dense
      data-textonly
      tabIndex={-1}
    >
      <div className={styles.annotation} data-text>
        <h2 className={styles.title}>{workStyle.title}</h2>
        <dl className={styles.notes}>
          {workStyle.items.map(({ title, text }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

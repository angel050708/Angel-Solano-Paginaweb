import { useContent } from "@/content/language";
import { rooms, WHOLE_PLAN } from "../house/plan";
import { PlanDrawing } from "../plan2d/PlanDrawing";
import styles from "./sections.module.css";

const EVERY_ROOM = rooms.map(({ id }) => id);

/** Con la casa completa a la vista: qué clase de cosas construye Angel. */
export function ServicesSection({ showDrawing }: { showDrawing: boolean }) {
  const { services } = useContent();
  return (
    <section id="servicios" className={styles.stop} data-stop="servicios" data-side="left" tabIndex={-1}>
      <div className={styles.annotation} data-text>
        <h2 className={styles.title}>{services.title}</h2>
        <dl className={styles.services}>
          {services.items.map(({ title, text }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      {showDrawing && (
        <div className={styles.figure}>
          <PlanDrawing view={WHOLE_PLAN} colored={EVERY_ROOM} />
        </div>
      )}
    </section>
  );
}

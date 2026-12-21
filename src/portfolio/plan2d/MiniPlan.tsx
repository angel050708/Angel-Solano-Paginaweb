import { rooms, type RoomId } from "../house/plan";
import { useContent } from "@/content/language";
import { roomAnchor, roomNamesIn } from "../house/roomNames";
import { wallPieces } from "../house/wallGeometry";
import styles from "./plan2d.module.css";

type MiniPlanProps = { activeRoom: RoomId | null; hidden: boolean };

const VIEW_BOX = "-0.3 -0.9 18.6 9.8";

/** Navegación por teclado: cada cuarto del plano es un enlace a su sección. */
export function MiniPlan({ activeRoom, hidden }: MiniPlanProps) {
  const content = useContent();
  const roomNames = roomNamesIn(content);
  return (
    <nav className={styles.miniPlan} aria-label={content.ui.houseNavigation} inert={hidden}>
      <svg viewBox={VIEW_BOX}>
        {rooms.map(({ id, bounds: b }) => (
          <a
            key={id}
            href={`#${roomAnchor(id)}`}
            aria-label={roomNames[id]}
            aria-current={id === activeRoom ? "location" : undefined}
          >
            <title>{roomNames[id]}</title>
            <rect x={b.x0} y={b.z0} width={b.x1 - b.x0} height={b.z1 - b.z0} />
          </a>
        ))}
        <g className={styles.miniWalls}>
          {wallPieces
            .filter(({ kind }) => kind !== "sill")
            .map(({ rect, kind }, index) => (
              <rect
                key={index}
                x={rect.x0}
                y={rect.z0}
                width={rect.x1 - rect.x0}
                height={rect.z1 - rect.z0}
                opacity={kind === "built" ? 1 : 0.45}
              />
            ))}
        </g>
      </svg>
    </nav>
  );
}

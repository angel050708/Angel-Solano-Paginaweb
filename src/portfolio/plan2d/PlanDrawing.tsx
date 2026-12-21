import { furniture } from "../house/furniture";
import type { Part } from "../house/parts";
import { parkedMovables } from "../house/movables";
import { dimensions, HOUSE, rooms, type Dimension, type Rect, type RoomId } from "../house/plan";
import { doorArc, doorLeaves, wallPieces, type WallPiece } from "../house/wallGeometry";
import styles from "./plan2d.module.css";

type PlanDrawingProps = {
  /** Ventana del plano que se dibuja, en metros. */
  view: Rect;
  /** Cuartos a color; el resto queda en línea. */
  colored?: RoomId[];
  withDimensions?: boolean;
};

const LINE = 0.025;

/** El mismo plano de la escena 3D, en SVG: portada sin WebGL y figura de cada proyecto. */
export function PlanDrawing({ view, colored = [], withDimensions = false }: PlanDrawingProps) {
  const isColored = (id: RoomId) => colored.includes(id);
  return (
    <svg
      className={styles.drawing}
      viewBox={`${view.x0} ${view.z0} ${view.x1 - view.x0} ${view.z1 - view.z0}`}
      aria-hidden="true"
    >
      {rooms.map(({ id, bounds: b, floor }) => (
        <rect
          key={id}
          x={b.x0}
          y={b.z0}
          width={b.x1 - b.x0}
          height={b.z1 - b.z0}
          fill={isColored(id) ? floor : "none"}
          stroke="none"
        />
      ))}
      {rooms.map(({ id }) => (
        <g key={id} className={isColored(id) ? undefined : styles.lineOnly}>
          {[...furniture[id], ...(parkedMovables[id] ?? [])].sort(byTopHeight).map((part, index) => (
            <PartSymbol key={index} part={part} />
          ))}
        </g>
      ))}
      {wallPieces.map((piece, index) => (
        <WallSymbol key={index} piece={piece} />
      ))}
      {doorLeaves.map((leaf) => (
        <polyline
          key={leaf.hinge.join()}
          className={styles.door}
          points={[...doorArc(leaf), leaf.hinge].map((point) => point.map((value) => value.toFixed(3)).join()).join(" ")}
          strokeWidth={LINE * 1.2}
        />
      ))}
      {withDimensions && dimensions.map((dimension) => <DimensionSymbol key={dimension.label} dimension={dimension} />)}
    </svg>
  );
}

const TICK = 0.13;

function DimensionSymbol({ dimension: { from, to } }: { dimension: Dimension }) {
  const [[x0, z], [x1]] = [from, to];
  const tick = (x: number) => `M${x - TICK} ${z + TICK}L${x + TICK} ${z - TICK}M${x} ${z - 0.2}V${HOUSE.z0 - 0.2}`;
  return <path d={`M${x0} ${z}H${x1}${tick(x0)}${tick(x1)}`} strokeWidth={LINE} />;
}

const topOf = ({ at, size }: Part) => at[1] + size[1];
const byTopHeight = (a: Part, b: Part) => topOf(a) - topOf(b);

function PartSymbol({ part }: { part: Part }) {
  const {
    shape,
    at: [x, , z],
    size: [width, , depth],
    turn = 0,
    color,
    outlined = true,
  } = part;
  const stroke = { strokeWidth: outlined ? LINE : 0 };
  if (shape !== "box") return <ellipse cx={x} cy={z} rx={width / 2} ry={depth / 2} fill={color} {...stroke} />;
  return (
    <rect
      x={x - width / 2}
      y={z - depth / 2}
      width={width}
      height={depth}
      transform={turn ? `rotate(${-turn} ${x} ${z})` : undefined}
      fill={color}
      {...stroke}
    />
  );
}

function WallSymbol({ piece: { rect, kind } }: { piece: WallPiece }) {
  const isUnfinished = kind === "partial";
  return (
    <rect
      x={rect.x0}
      y={rect.z0}
      width={rect.x1 - rect.x0}
      height={rect.z1 - rect.z0}
      className={kind === "built" ? styles.poche : styles.openWall}
      strokeWidth={LINE * 1.4}
      strokeDasharray={isUnfinished ? "0.16 0.1" : undefined}
    />
  );
}

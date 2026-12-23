import { palette } from "../palette";
import { BAR_STEP, BARS_BEFORE_LINE, CHART_AT, CHART_WIDTH, MAP_TOP, SCALE_MODEL_AT } from "./furniture";
import { ball, box, cylinder, place, type Part } from "./parts";
import type { RoomId } from "./plan";

/** Piezas que se mueven en 3D. Viven aquí para que el plano SVG también las dibuje, quietas. */

export const SCALE_MODEL_BASE_HEIGHT = 0.05;
const MINI_WALL_HEIGHT = 0.42;
const MINI_WINDOW_HEIGHT = 0.2;

export const scaleModelBase: Part[] = [box([0, 0, 0], [1.24, SCALE_MODEL_BASE_HEIGHT, 1], palette.orange)];

const miniWall = (x: number, z: number, width: number, depth: number, height = MINI_WALL_HEIGHT) =>
  box([x, 0, z], [width, height, depth], palette.plaster);

export const scaleModelWalls: Part[] = [
  miniWall(0, -0.38, 1, 0.07),
  miniWall(-0.47, 0, 0.07, 0.7),
  miniWall(0.47, 0, 0.07, 0.7),
  miniWall(0.08, -0.12, 0.06, 0.46),
  miniWall(0.28, 0.1, 0.32, 0.06),
  miniWall(-0.28, 0.38, 0.44, 0.07, MINI_WINDOW_HEIGHT),
  miniWall(0.34, 0.38, 0.3, 0.07, MINI_WINDOW_HEIGHT),
];

export const SCALE_MODEL_TURN = -8;

export const CAR_COLORS = [palette.orange, palette.butter, palette.pool];

export function car(color: string): Part[] {
  const wheel = (x: number, z: number) => box([x, 0, z], [0.13, 0.1, 0.05], palette.ink, { outlined: false });
  const headlight = (z: number) =>
    box([0.31, 0.1, z], [0.02, 0.05, 0.06], palette.butter, { outlined: false, glows: true });
  return [
    wheel(-0.17, -0.14),
    wheel(0.17, -0.14),
    wheel(-0.17, 0.14),
    wheel(0.17, 0.14),
    box([0, 0.05, 0], [0.62, 0.14, 0.3], color),
    box([-0.04, 0.19, 0], [0.32, 0.12, 0.25], palette.plaster),
    headlight(0.09),
    headlight(-0.09),
  ];
}

export const BASKETBALL: Part[] = [
  ball([0, 0, 0], [0.32, 0.32, 0.32], palette.orange, { outlined: false }),
  cylinder([0, 0.15, 0], [0.33, 0.02, 0.33], palette.ink, { outlined: false }),
];

type ProbabilityBar = { before: number; after: number; passesLine: boolean };

/** Alturas de la distribución antes y después de un dato nuevo. */
export const PROBABILITY_BARS: ProbabilityBar[] = [
  [0.16, 0.1],
  [0.4, 0.2],
  [0.74, 0.38],
  [0.95, 0.62],
  [0.8, 0.86],
  [0.56, 0.98],
  [0.34, 0.76],
  [0.2, 0.46],
  [0.1, 0.24],
].map(([before, after], index) => ({ before, after, passesLine: index >= BARS_BEFORE_LINE }));

export const probabilityBar = ({ before, passesLine }: ProbabilityBar): Part[] => [
  box([0, 0, 0], [0.15, before, 0.36], passesLine ? palette.butter : palette.pool, { glows: passesLine }),
];

export const barPosition = (index: number): Part["at"] => [
  CHART_AT[0] - CHART_WIDTH / 2 + 0.05 + (index + 0.5) * BAR_STEP,
  CHART_AT[1],
  CHART_AT[2],
];

/** Posición de reposo de lo que se mueve, para la versión quieta. */
export const parkedMovables: Partial<Record<RoomId, Part[]>> = {
  roomify: place([...scaleModelBase, ...scaleModelWalls], SCALE_MODEL_AT, SCALE_MODEL_TURN),
  linea: PROBABILITY_BARS.flatMap((bar, index) => place(probabilityBar(bar), barPosition(index))),
  flota: [
    ...place(car(CAR_COLORS[0]), [15.2, MAP_TOP, 4.8]),
    ...place(car(CAR_COLORS[1]), [17.5, MAP_TOP, 7], 90),
    ...place(car(CAR_COLORS[2]), [15, MAP_TOP, 7.1], 90),
  ],
};

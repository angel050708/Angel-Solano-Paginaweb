import { palette } from "../palette";
import { ball, box, cone, cylinder, place, type Part } from "./parts";
import type { Point, RoomId } from "./plan";

const { plaster, ink, inkSoft, orange, orangeDeep, butter, pool, poolLight, concrete, paper } = palette;
const LEAF = "#2F9C86";
const LEAF_DARK = "#17706C";
const WATER = "#35B3B0";

function table(width: number, height: number, depth: number, color: string): Part[] {
  const [legX, legZ] = [width / 2 - 0.08, depth / 2 - 0.08];
  const legs = [-1, 1].flatMap((sideX) =>
    [-1, 1].map((sideZ) => box([sideX * legX, 0, sideZ * legZ], [0.07, height - 0.07, 0.07], ink, { outlined: false })),
  );
  return [...legs, box([0, height - 0.07, 0], [width, 0.07, depth], color)];
}

function plant(scale = 1): Part[] {
  return [
    cylinder([0, 0, 0], [0.34 * scale, 0.32 * scale, 0.34 * scale], orangeDeep),
    ball([0, 0.28 * scale, 0], [0.62 * scale, 0.66 * scale, 0.62 * scale], LEAF),
  ];
}

function tree(scale = 1): Part[] {
  return [
    cylinder([0, 0, 0], [0.14 * scale, 0.7 * scale, 0.14 * scale], "#8A4B2A"),
    ball([0, 0.5 * scale, 0], [1.25 * scale, 1.15 * scale, 1.25 * scale], LEAF),
    ball([-0.36 * scale, 0.45 * scale, 0.34 * scale], [0.75 * scale, 0.7 * scale, 0.75 * scale], LEAF_DARK),
  ];
}

function stool(color: string): Part[] {
  return [
    cylinder([0, 0, 0], [0.08, 0.42, 0.08], ink, { outlined: false }),
    cylinder([0, 0.42, 0], [0.42, 0.08, 0.42], color),
  ];
}

const DRAFTING_TABLE: Part["at"] = [2.45, 0, 1.55];
export const DRAFTING_TABLE_TOP = 0.78;
/** Sitio de la maqueta que se levanta sola sobre la mesa de Roomify. */
export const SCALE_MODEL_AT: Part["at"] = [3.1, DRAFTING_TABLE_TOP, 1.55];

function blueprintSheet(): Part[] {
  const line = (x: number, z: number, width: number, depth: number) =>
    box([x, 0.02, z], [width, 0.01, depth], plaster, { outlined: false });
  return [
    box([0, 0, 0], [1.15, 0.02, 0.92], inkSoft),
    line(0, -0.3, 0.8, 0.03),
    line(0, 0.3, 0.8, 0.03),
    line(-0.4, 0, 0.03, 0.62),
    line(0.4, 0, 0.03, 0.62),
    line(0.05, -0.1, 0.03, 0.4),
    line(0.22, 0.08, 0.34, 0.03),
  ];
}

const roomify: Part[] = [
  ...place(table(2.9, DRAFTING_TABLE_TOP, 1.35, plaster), DRAFTING_TABLE),
  ...place(blueprintSheet(), [1.75, DRAFTING_TABLE_TOP, 1.55], 6),
  box([2.5, DRAFTING_TABLE_TOP, 2.08], [0.5, 0.04, 0.06], orange, { turn: -12 }),
  ...place(stool(orange), [1.9, 0, 2.75]),
  ...place(stool(pool), [3.2, 0, 2.7]),
  box([3.75, 0, -0.18], [1.5, 0.62, 0.55], pool),
  box([3.75, 0.2, 0.1], [1.4, 0.02, 0.02], ink, { outlined: false }),
  box([3.75, 0.41, 0.1], [1.4, 0.02, 0.02], ink, { outlined: false }),
  cylinder([3.4, 0.62, -0.18], [0.12, 0.5, 0.12], plaster),
  cylinder([3.62, 0.62, -0.12], [0.12, 0.62, 0.12], butter),
  cylinder([3.8, 0.62, -0.22], [0.12, 0.42, 0.12], orange),
  ...place(plant(1.05), [0.6, 0, 3.4]),
];

type Photo = { x: number; y: number; width: number; height: number; back: string; front: string };

export const photos: Photo[] = [
  { x: -1.35, y: 1.02, width: 0.62, height: 0.72, back: poolLight, front: orange },
  { x: -0.62, y: 1.16, width: 0.58, height: 0.58, back: butter, front: inkSoft },
  { x: 0.18, y: 1.02, width: 0.8, height: 0.72, back: orange, front: butter },
  { x: 1.12, y: 1.12, width: 0.78, height: 0.62, back: inkSoft, front: poolLight },
  { x: -1.25, y: 0.3, width: 0.8, height: 0.58, back: butter, front: pool },
  { x: -0.38, y: 0.3, width: 0.66, height: 0.72, back: pool, front: plaster },
  { x: 0.42, y: 0.3, width: 0.66, height: 0.58, back: poolLight, front: ink },
  { x: 1.2, y: 0.3, width: 0.62, height: 0.68, back: plaster, front: orange },
];

export const PHOTO_WALL_AT: Part["at"] = [7.2, 0, 0.34];
const PHOTO_WALL_DEPTH = 0.12;
export const PHOTO_FRONT_Z = PHOTO_WALL_AT[2] + PHOTO_WALL_DEPTH / 2;

const photoWall: Part[] = [
  box(PHOTO_WALL_AT, [3.7, 1.95, PHOTO_WALL_DEPTH], plaster),
  ...photos.flatMap(({ x, y, width, height, back, front }) => {
    const centerX = PHOTO_WALL_AT[0] + x;
    return [
      box([centerX, y, PHOTO_FRONT_Z + 0.02], [width, height, 0.04], back),
      box([centerX, y + 0.04, PHOTO_FRONT_Z + 0.05], [width * 0.52, height * 0.34, 0.03], front, { outlined: false }),
      box([centerX, y + height * 0.46, PHOTO_FRONT_Z + 0.05], [width * 0.26, height * 0.26, 0.03], front, {
        outlined: false,
      }),
    ];
  }),
];

const social: Part[] = [
  ...photoWall,
  box([7.2, 0, 2.95], [2.1, 0.4, 0.72], pool),
  box([7.2, 0.4, 2.93], [1.9, 0.1, 0.6], poolLight),
  box([7.2, 0.1, 3.36], [2.1, 0.62, 0.18], pool),
  cylinder([8.7, 0, 2.2], [0.55, 0.36, 0.55], butter),
  ...place(plant(0.95), [5.55, 0, 0.6]),
];

/** Camiseta con el origen en el ruedo, de frente a +z. */
export function tee(color: string, scale = 1): Part[] {
  const s = (value: number) => value * scale;
  return [
    box([0, 0, 0], [s(0.46), s(0.62), s(0.2)], color),
    box([s(-0.31), s(0.36), 0], [s(0.18), s(0.24), s(0.18)], color),
    box([s(0.31), s(0.36), 0], [s(0.18), s(0.24), s(0.18)], color),
  ];
}

function mannequin(): Part[] {
  return [
    cylinder([0, 0, 0], [1.15, 0.16, 1.15], butter),
    cylinder([0, 0.16, 0], [0.07, 0.5, 0.07], ink, { outlined: false }),
    ...place(tee(orange, 1.15), [0, 0.6, 0]),
    box([0, 0.86, 0.12], [0.34, 0.09, 0.02], plaster, { outlined: false }),
    cylinder([0, 1.31, 0], [0.15, 0.12, 0.15], plaster),
  ];
}

const RAIL_HEIGHT = 1.32;
const GARMENTS = [orange, plaster, ink, butter, poolLight, orange, plaster, inkSoft];

/** Perchero contra la pared del fondo: las prendas cuelgan de canto. */
const clothesRack: Part[] = [
  box([10.25, 0, 0.55], [0.06, RAIL_HEIGHT, 0.06], ink, { outlined: false }),
  box([12.75, 0, 0.55], [0.06, RAIL_HEIGHT, 0.06], ink, { outlined: false }),
  box([10.25, 0, 0.55], [0.08, 0.05, 0.6], ink, { outlined: false }),
  box([12.75, 0, 0.55], [0.08, 0.05, 0.6], ink, { outlined: false }),
  box([11.5, RAIL_HEIGHT, 0.55], [2.56, 0.05, 0.06], ink, { outlined: false }),
  ...GARMENTS.flatMap((color, index) => {
    const x = 10.52 + index * 0.28;
    return [
      box([x, 0.52, 0.55], [0.1, 0.72, 0.42], color),
      box([x, 1, 0.55], [0.11, 0.22, 0.62], color),
    ];
  }),
];

function kettlebell(color: string): Part[] {
  return [
    ball([0, 0, 0], [0.26, 0.24, 0.26], color, { outlined: false }),
    box([0, 0.22, 0], [0.18, 0.05, 0.05], ink, { outlined: false }),
  ];
}

const weightShelf: Part[] = [
  box([9.82, 0, 1.75], [0.46, 0.46, 1.3], plaster),
  ...place(kettlebell(orange), [9.82, 0.46, 1.32]),
  ...place(kettlebell(inkSoft), [9.82, 0.46, 1.74]),
  ...place(kettlebell(butter), [9.82, 0.46, 2.16]),
];

const COUNTER_TOP = 0.82;
export const SHOPPING_BAG_AT: Part["at"] = [11.78, COUNTER_TOP, 2.2];
export const SHOPPING_BAG_HEIGHT = 0.42;
export const LAPTOP_AT: Part["at"] = [12.42, COUNTER_TOP, 2.2];
export const LAPTOP_TURN = 34;

const shoppingBag: Part[] = [
  box([0, 0, 0], [0.38, SHOPPING_BAG_HEIGHT, 0.22], orange),
  box([-0.09, SHOPPING_BAG_HEIGHT, 0], [0.03, 0.12, 0.03], ink, { outlined: false }),
  box([0.09, SHOPPING_BAG_HEIGHT, 0], [0.03, 0.12, 0.03], ink, { outlined: false }),
  box([0, SHOPPING_BAG_HEIGHT + 0.12, 0], [0.21, 0.03, 0.03], ink, { outlined: false }),
];

/** El panel de administración: la escena dibuja las barras en su pantalla. */
const laptop: Part[] = [
  box([0, 0, 0.04], [0.58, 0.03, 0.36], concrete),
  box([0, 0.03, -0.16], [0.58, 0.4, 0.03], ink),
  box([0, 0.06, -0.142], [0.52, 0.34, 0.01], paper, { outlined: false, glows: true }),
];

const tienda: Part[] = [
  ...clothesRack,
  ...weightShelf,
  ...place(mannequin(), [10.75, 0, 2.55], 34),
  box([12.1, 0, 2.2], [1.36, COUNTER_TOP - 0.06, 0.62], inkSoft),
  box([12.1, COUNTER_TOP - 0.06, 2.2], [1.46, 0.06, 0.72], plaster),
  ...place(shoppingBag, SHOPPING_BAG_AT, 20),
  ...place(laptop, LAPTOP_AT, LAPTOP_TURN),
];

/** Aro de Línea Justa: por su centro cae el tiro. */
export const RIM_AT: Part["at"] = [10.35, 1.3, 4.78];
const RIM_RADIUS = 0.25;
const COURT_LINE = 0.05;

/** Anillo hecho de tramos rectos, con las mismas cajas que todo lo demás. */
function ringOf(radius: number, segments: number, segment: (length: number) => Part): Part[] {
  const step = 360 / segments;
  const length = 2 * radius * Math.sin(Math.PI / segments) + 0.03;
  return Array.from({ length: segments }, (_, index) => {
    const degrees = step * (index + 0.5);
    const angle = (degrees * Math.PI) / 180;
    return place([segment(length)], [Math.cos(angle) * radius, 0, Math.sin(angle) * radius], 90 - degrees);
  }).flat();
}

const courtLine = (x: number, z: number, width: number, depth: number) =>
  box([x, 0.03, z], [width, 0.012, depth], plaster, { outlined: false });

const court: Part[] = [
  cylinder([RIM_AT[0], 0, 6.05], [1.12, 0.015, 1.12], poolLight),
  box([RIM_AT[0], 0.01, 5.1], [1.15, 0.02, 1.9], pool),
  courtLine(RIM_AT[0] - 0.575, 5.1, COURT_LINE, 1.9),
  courtLine(RIM_AT[0] + 0.575, 5.1, COURT_LINE, 1.9),
  courtLine(RIM_AT[0], 6.05, 1.2, COURT_LINE),
];

const hoop: Part[] = [
  box([RIM_AT[0], 0, 4.3], [0.12, 1.4, 0.12], ink, { outlined: false }),
  box([RIM_AT[0], 1.18, 4.42], [1.15, 0.8, 0.06], plaster),
  box([RIM_AT[0], 1.34, 4.46], [0.46, 0.04, 0.02], orange, { outlined: false }),
  box([RIM_AT[0], 1.7, 4.46], [0.46, 0.04, 0.02], orange, { outlined: false }),
  box([RIM_AT[0] - 0.21, 1.34, 4.46], [0.04, 0.4, 0.02], orange, { outlined: false }),
  box([RIM_AT[0] + 0.21, 1.34, 4.46], [0.04, 0.4, 0.02], orange, { outlined: false }),
  ...place(ringOf(RIM_RADIUS, 12, (length) => box([0, 0, 0], [length, 0.05, 0.05], orangeDeep, { outlined: false })), RIM_AT),
  ...place(ringOf(RIM_RADIUS * 0.82, 10, () => box([0, 0, 0], [0.025, 0.3, 0.025], plaster, { outlined: false })), [
    RIM_AT[0],
    RIM_AT[1] - 0.3,
    RIM_AT[2],
  ]),
];

/** Base de la distribución de probabilidad. "La línea" separa lo que falla de lo que sale. */
export const CHART_AT: Part["at"] = [12.05, 0.36, 6.35];
export const CHART_WIDTH = 1.9;
/** Barras que quedan antes de la línea. */
export const BARS_BEFORE_LINE = 5;
export const BAR_STEP = 0.2;

const chart: Part[] = [
  box([CHART_AT[0], 0, CHART_AT[2]], [CHART_WIDTH + 0.12, CHART_AT[1], 0.62], inkSoft),
  box(
    [CHART_AT[0] - CHART_WIDTH / 2 + 0.05 + BARS_BEFORE_LINE * BAR_STEP, CHART_AT[1], CHART_AT[2]],
    [0.035, 1.22, 0.56],
    orange,
    { glows: true },
  ),
];

const spareBall = (x: number, z: number): Part => ball([x, 0, z], [0.3, 0.3, 0.3], orangeDeep, { outlined: false });

const linea: Part[] = [...court, ...hoop, ...chart, spareBall(9.5, 5.5), spareBall(9.62, 5.95)];

/** Calles del mapa de la flota: los autos las recorren por el centro. */
export const ROUTE: Point[] = [
  [13.75, 4.8],
  [16.25, 4.8],
  [16.25, 6.3],
  [17.5, 6.3],
  [17.5, 7.8],
  [15, 7.8],
  [15, 6.3],
  [13.75, 6.3],
];
export const MAP_TOP = 0.08;

type CityBlock = { at: Point; towers: [dx: number, dz: number, width: number, depth: number, height: number, color: string][] };

const cityBlocks: CityBlock[] = [
  { at: [14.38, 5.55], towers: [[-0.18, 0, 0.4, 0.8, 0.34, plaster], [0.24, 0.16, 0.32, 0.46, 0.62, butter]] },
  { at: [15.62, 5.55], towers: [[0, -0.18, 0.78, 0.36, 0.26, plaster], [0.14, 0.24, 0.46, 0.34, 0.5, paper]] },
  { at: [16.88, 5.55], towers: [[0, 0, 0.7, 0.8, 0.02, LEAF]] },
  { at: [14.38, 7.05], towers: [[0, 0, 0.74, 0.8, 0.02, WATER]] },
  { at: [15.62, 7.05], towers: [[-0.2, 0.05, 0.34, 0.74, 0.72, plaster], [0.22, -0.12, 0.36, 0.4, 0.3, orange]] },
  { at: [16.88, 7.05], towers: [[0, 0.14, 0.72, 0.46, 0.22, plaster], [-0.12, -0.24, 0.4, 0.24, 0.4, butter]] },
];

const ROUTE_WIDTH = 0.08;

const routeStripes: Part[] = ROUTE.map(([x, z], index) => {
  const [nextX, nextZ] = ROUTE[(index + 1) % ROUTE.length];
  return box(
    [(x + nextX) / 2, MAP_TOP, (z + nextZ) / 2],
    [Math.abs(nextX - x) + ROUTE_WIDTH, 0.012, Math.abs(nextZ - z) + ROUTE_WIDTH],
    orange,
    { outlined: false },
  );
});

const flota: Part[] = [
  box([15.62, 0.02, 6.3], [4.3, MAP_TOP - 0.02, 3.6], "#EEF1EA"),
  ...routeStripes,
  ...cityBlocks.flatMap(({ at: [x, z], towers }) => [
    box([x, MAP_TOP, z], [0.9, 0.05, 1.05], "#A9D3C8"),
    ...towers.map(([dx, dz, width, depth, height, color]) =>
      box([x + dx, MAP_TOP + 0.05, z + dz], [width, height, depth], color),
    ),
  ]),
  cone([13.75, 0, 8.3], [0.26, 0.42, 0.26], orange),
  cone([17.55, 0, 8.3], [0.26, 0.42, 0.26], orange),
];

export const BLACKBOARD_AT: Part["at"] = [15.35, 0.5, 0.42];

function schoolDesk(color: string): Part[] {
  return [
    ...table(0.78, 0.52, 0.46, color),
    box([0, 0.28, 0.46], [0.4, 0.05, 0.36], inkSoft),
    box([0, 0.28, 0.63], [0.4, 0.38, 0.05], inkSoft),
    box([-0.14, 0, 0.46], [0.05, 0.28, 0.32], ink, { outlined: false }),
    box([0.14, 0, 0.46], [0.05, 0.28, 0.32], ink, { outlined: false }),
  ];
}

/** Pupitres que todavía no llegan: solo se dibujan punteados. */
export const PENDING_DESKS: Point[] = [[16.6, 2.85]];

function scaffold(): Part[] {
  const [width, depth, height] = [0.62, 1.9, 1.9];
  const pole = (x: number, z: number) => box([x, 0, z], [0.05, height, 0.05], orangeDeep);
  const rail = (y: number, x: number) => box([x, y, 0], [0.04, 0.04, depth], orangeDeep, { outlined: false });
  const [sideX, sideZ] = [width / 2, depth / 2];
  return [
    pole(-sideX, -sideZ),
    pole(sideX, -sideZ),
    pole(-sideX, sideZ),
    pole(sideX, sideZ),
    box([0, 0.86, 0], [width + 0.1, 0.05, depth + 0.1], butter),
    box([0, 1.6, 0], [width + 0.1, 0.05, depth * 0.6], butter),
    rail(1.2, -sideX),
    rail(1.2, sideX),
    rail(height - 0.05, -sideX),
    rail(height - 0.05, sideX),
  ];
}

const academico: Part[] = [
  box(BLACKBOARD_AT, [2.9, 1.2, 0.08], "#176B68"),
  box([BLACKBOARD_AT[0], 0.44, 0.48], [2.98, 0.06, 0.14], butter),
  box([BLACKBOARD_AT[0], 1.7, BLACKBOARD_AT[2]], [2.98, 0.06, 0.12], butter),
  box([14.1, 0, BLACKBOARD_AT[2]], [0.08, 0.5, 0.08], ink, { outlined: false }),
  box([16.6, 0, BLACKBOARD_AT[2]], [0.08, 0.5, 0.08], ink, { outlined: false }),
  ...place(schoolDesk(orange), [14.1, 0, 1.55]),
  ...place(schoolDesk(butter), [15.35, 0, 1.55]),
  ...place(schoolDesk(orange), [16.6, 0, 1.55]),
  ...place(schoolDesk(butter), [14.1, 0, 2.85]),
  ...place(schoolDesk(orange), [15.35, 0, 2.85]),
  ...place(scaffold(), [17.45, 0, 1.55]),
  box([17.35, 0, 3.4], [0.66, 0.16, 0.42], orangeDeep),
  box([17.38, 0.16, 3.4], [0.5, 0.16, 0.42], orange),
];

export const POOL_AT: Part["at"] = [1.25, 0, 5.95];

const patio: Part[] = [
  box(POOL_AT, [1.75, 0.1, 2.9], plaster),
  box([POOL_AT[0], 0.1, POOL_AT[2]], [1.45, 0.015, 2.6], WATER, { glows: true }),
  ...[7.75, 7.15, 6.55, 5.95, 5.35, 4.75].map((z) => box([3.3, 0.02, z], [0.95, 0.03, 0.44], plaster)),
  ...place(tree(0.85), [3.88, 0, 5.05]),
  ...place(plant(0.8), [0.45, 0, 7.6]),
  ...place(plant(0.7), [2.25, 0, 7.6]),
];

export const SABER_WALL_AT: Part["at"] = [6.75, 0, 4.35];
export const SABER_HEIGHT = 1.68;

const estudio: Part[] = [
  box(SABER_WALL_AT, [3.1, 2.05, 0.14], "#2B3787"),
  ...place(table(2.3, 0.7, 0.72, plaster), [6.75, 0, 4.9]),
  box([6.75, 0.7, 4.75], [0.3, 0.1, 0.18], ink, { outlined: false }),
  box([6.75, 0.8, 4.75], [0.98, 0.58, 0.06], ink),
  box([6.75, 0.84, 4.79], [0.9, 0.5, 0.02], "#9FE3DA", { glows: true, outlined: false }),
  box([6.72, 0.7, 5.07], [0.6, 0.03, 0.2], ink),
  cylinder([7.55, 0.7, 4.95], [0.15, 0.16, 0.15], orange),
  box([5.95, 0.7, 4.87], [0.36, 0.2, 0.26], butter),
  cylinder([6.75, 0.02, 6.3], [2, 0.02, 2], butter),
  cylinder([6.75, 0, 5.65], [0.1, 0.4, 0.1], ink, { outlined: false }),
  box([6.75, 0.4, 5.65], [0.56, 0.1, 0.54], orange),
  box([6.75, 0.5, 5.9], [0.52, 0.52, 0.08], orange),
  box([8.66, 0, 5.4], [0.36, 1.35, 1.3], plaster),
  box([8.46, 0.12, 5.4], [0.04, 0.36, 1.14], pool, { outlined: false }),
  box([8.46, 0.54, 5.2], [0.04, 0.32, 0.72], orange, { outlined: false }),
  box([8.46, 0.94, 5.5], [0.04, 0.3, 0.9], butter, { outlined: false }),
  ...place(plant(1), [5.15, 0, 7.45]),
];

export const furniture: Record<RoomId, Part[]> = {
  roomify,
  social,
  tienda,
  linea,
  flota,
  academico,
  patio,
  estudio,
};

/** Losa sobre la que descansa toda la maqueta. */
export const BASE_SLAB: Part = box([9, -0.12, 4], [19, 0.12, 10.2], concrete);

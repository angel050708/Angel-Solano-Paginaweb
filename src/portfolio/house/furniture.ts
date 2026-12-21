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

function armchair(color: string, cushion: string): Part[] {
  return [
    box([0, 0.08, 0], [0.95, 0.26, 0.9], color),
    box([0, 0.34, 0.06], [0.62, 0.12, 0.7], cushion),
    box([0, 0.08, -0.42], [0.95, 0.82, 0.2], color),
    box([-0.42, 0.34, 0.06], [0.16, 0.24, 0.76], color),
    box([0.42, 0.34, 0.06], [0.16, 0.24, 0.76], color),
  ];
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

export const CHAT_LEFT: Point = [10.45, 2];
export const CHAT_RIGHT: Point = [12.25, 2];

const mensajes: Part[] = [
  cylinder([11.35, 0.02, 2], [2.9, 0.02, 2.9], "#7FCBC2"),
  ...place(armchair(orange, "#FFB57D"), [CHAT_LEFT[0], 0, CHAT_LEFT[1]], 78),
  ...place(armchair(butter, plaster), [CHAT_RIGHT[0], 0, CHAT_RIGHT[1]], -78),
  cylinder([11.35, 0, 2.1], [0.1, 0.4, 0.1], ink, { outlined: false }),
  cylinder([11.35, 0.4, 2.1], [0.6, 0.06, 0.6], plaster),
  cylinder([11.28, 0.46, 2.05], [0.13, 0.13, 0.13], orange, { outlined: false }),
  cylinder([12.7, 0, 0.55], [0.3, 0.04, 0.3], ink),
  cylinder([12.7, 0.04, 0.55], [0.05, 1.3, 0.05], ink, { outlined: false }),
  cone([12.7, 1.25, 0.55], [0.55, 0.36, 0.55], butter, { glows: true }),
  ...place(plant(0.9), [9.95, 0, 0.55]),
];

export const BALLOT_BOX_AT: Part["at"] = [11.1, 0, 6.35];
export const BALLOT_BOX_TOP = 1.02;

function votingBooth(curtain: string): Part[] {
  return [
    box([-0.42, 0, 0], [0.06, 1.55, 0.72], plaster),
    box([0.42, 0, 0], [0.06, 1.55, 0.72], plaster),
    box([0, 0, -0.33], [0.78, 1.55, 0.06], plaster),
    box([0, 0.72, -0.1], [0.78, 0.05, 0.4], paper),
    box([0, 1.36, 0.33], [0.9, 0.1, 0.06], ink),
    box([-0.2, 0.42, 0.33], [0.38, 0.94, 0.05], curtain),
  ];
}

const elecciones: Part[] = [
  ...place(votingBooth(orange), [9.75, 0, 4.66]),
  ...place(votingBooth(pool), [10.72, 0, 4.66]),
  ...place(votingBooth(orange), [11.69, 0, 4.66]),
  box([BALLOT_BOX_AT[0], 0, BALLOT_BOX_AT[2]], [1.35, 0.22, 1.2], inkSoft),
  box([BALLOT_BOX_AT[0], 0.22, BALLOT_BOX_AT[2]], [0.95, 0.72, 0.8], pool),
  box([BALLOT_BOX_AT[0], 0.94, BALLOT_BOX_AT[2]], [1.05, 0.08, 0.9], plaster),
  box([BALLOT_BOX_AT[0], BALLOT_BOX_TOP, BALLOT_BOX_AT[2]], [0.6, 0.012, 0.1], ink, { outlined: false }),
  box([BALLOT_BOX_AT[0], 0.4, BALLOT_BOX_AT[2] + 0.41], [0.46, 0.34, 0.02], plaster),
  box([BALLOT_BOX_AT[0], 0.55, BALLOT_BOX_AT[2] + 0.43], [0.26, 0.05, 0.02], orange, { outlined: false }),
  ...place(table(0.7, 0.62, 1.1, plaster), [12.7, 0, 6.4]),
  box([12.7, 0.62, 6.2], [0.34, 0.12, 0.44], paper),
  box([12.7, 0.62, 6.72], [0.34, 0.06, 0.44], butter),
];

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
  mensajes,
  elecciones,
  flota,
  academico,
  patio,
  estudio,
};

/** Losa sobre la que descansa toda la maqueta. */
export const BASE_SLAB: Part = box([9, -0.12, 4], [19, 0.12, 10.2], concrete);

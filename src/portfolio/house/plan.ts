import type { ProjectId } from "@/content/facts";

/**
 * Única descripción de la casa. La leen el plano SVG y la escena 3D.
 * Unidades en metros; x crece al este y z al sur, con el origen en la esquina noroeste.
 */

export type Point = readonly [x: number, z: number];
export type Rect = { x0: number; z0: number; x1: number; z1: number };

export type RoomId = ProjectId | "patio" | "estudio";

export type Room = {
  id: RoomId;
  bounds: Rect;
  floor: string;
  underConstruction?: boolean;
};

export type Opening = {
  kind: "door" | "window" | "gap";
  /** Distancia desde el inicio del muro hasta el centro del hueco. */
  at: number;
  width: number;
  /** Lado hacia el que abre la hoja: +1 al sur o al este, -1 al norte o al oeste. */
  swing?: 1 | -1;
};

export type WallKind = "built" | "partial" | "garden";

export type Wall = {
  from: Point;
  to: Point;
  thickness: number;
  kind: WallKind;
  openings?: Opening[];
};

/** Los planos se cortan cerca de 1.20 m: a esa altura se levantan los muros terminados. */
export const WALL_HEIGHT: Record<WallKind, number> = { built: 1.25, partial: 0.42, garden: 0.28 };
export const SILL_HEIGHT = 0.42;

export const HOUSE: Rect = { x0: 0, z0: -0.6, x1: 18, z1: 8.6 };

const PLAN_MARGIN = 0.3;
export const WHOLE_PLAN: Rect = {
  x0: HOUSE.x0 - PLAN_MARGIN,
  z0: HOUSE.z0 - PLAN_MARGIN,
  x1: HOUSE.x1 + PLAN_MARGIN,
  z1: HOUSE.z1 + PLAN_MARGIN,
};

export const rooms: Room[] = [
  { id: "roomify", bounds: { x0: 0, z0: -0.6, x1: 5, z1: 4 }, floor: "#FFD15C" },
  { id: "social", bounds: { x0: 5, z0: 0, x1: 9.4, z1: 4 }, floor: "#FF8D3C" },
  { id: "mensajes", bounds: { x0: 9.4, z0: 0, x1: 13.2, z1: 4 }, floor: "#2A9C98" },
  { id: "elecciones", bounds: { x0: 9, z0: 4, x1: 13.2, z1: 8 }, floor: "#9ED8CE" },
  { id: "flota", bounds: { x0: 13.2, z0: 4, x1: 18, z1: 8.6 }, floor: "#C3CEC9", underConstruction: true },
  { id: "academico", bounds: { x0: 13.2, z0: 0, x1: 18, z1: 4 }, floor: "#D3DCD7", underConstruction: true },
  { id: "patio", bounds: { x0: 0, z0: 4, x1: 4.6, z1: 8 }, floor: "#E9E3D0" },
  { id: "estudio", bounds: { x0: 4.6, z0: 4, x1: 9, z1: 8 }, floor: "#5C69B8" },
];

/** Hasta dónde llega un cuarto, medido desde sus ejes: justo después de la cara exterior de sus muros. */
export const ROOM_REACH = 0.135;

const EXTERIOR = 0.26;
const INTERIOR = 0.16;

/** Los muros bajos arrancan pegados a la cara de los terminados, sin meterse en ellos. */
export const walls: Wall[] = [
  {
    from: [0, -0.6],
    to: [5, -0.6],
    thickness: EXTERIOR,
    kind: "built",
    openings: [{ kind: "window", at: 1.7, width: 1.9 }],
  },
  {
    from: [0, -0.6],
    to: [0, 4],
    thickness: EXTERIOR,
    kind: "built",
    openings: [{ kind: "window", at: 2.5, width: 2 }],
  },
  { from: [5, -0.6], to: [5, 0], thickness: EXTERIOR, kind: "built" },
  {
    from: [5, 0],
    to: [13.2, 0],
    thickness: EXTERIOR,
    kind: "built",
    openings: [{ kind: "window", at: 6.3, width: 1.9 }],
  },
  {
    from: [0, 4],
    to: [4.6, 4],
    thickness: EXTERIOR,
    kind: "built",
    openings: [{ kind: "door", at: 3.3, width: 1, swing: -1 }],
  },
  {
    from: [4.6, 4],
    to: [4.6, 8],
    thickness: EXTERIOR,
    kind: "built",
    openings: [{ kind: "door", at: 2.6, width: 0.95, swing: 1 }],
  },
  {
    from: [4.6, 8],
    to: [13.2, 8],
    thickness: EXTERIOR,
    kind: "built",
    openings: [
      { kind: "window", at: 2.2, width: 2.4 },
      { kind: "window", at: 6.5, width: 2.2 },
    ],
  },
  {
    from: [13.2, 0],
    to: [13.2, 8],
    thickness: EXTERIOR,
    kind: "built",
    openings: [
      { kind: "gap", at: 2.9, width: 1 },
      { kind: "gap", at: 5, width: 1 },
    ],
  },
  {
    from: [5, 0],
    to: [5, 4],
    thickness: INTERIOR,
    kind: "built",
    openings: [{ kind: "door", at: 3.1, width: 0.9, swing: -1 }],
  },
  {
    from: [9.4, 0],
    to: [9.4, 4],
    thickness: INTERIOR,
    kind: "built",
    openings: [{ kind: "door", at: 3.1, width: 0.9, swing: -1 }],
  },
  {
    from: [4.6, 4],
    to: [13.2, 4],
    thickness: INTERIOR,
    kind: "built",
    openings: [{ kind: "door", at: 7.6, width: 0.9, swing: -1 }],
  },
  {
    from: [9, 4],
    to: [9, 8],
    thickness: INTERIOR,
    kind: "built",
    openings: [{ kind: "door", at: 3.2, width: 0.9, swing: -1 }],
  },

  {
    from: [13.475, 0],
    to: [18, 0],
    thickness: EXTERIOR,
    kind: "partial",
    openings: [{ kind: "gap", at: 3.3, width: 1.2 }],
  },
  { from: [18, 0], to: [18, 8.6], thickness: EXTERIOR, kind: "partial" },
  {
    from: [13.425, 4],
    to: [18, 4],
    thickness: INTERIOR,
    kind: "partial",
    openings: [{ kind: "gap", at: 3.5, width: 1 }],
  },
  { from: [13.2, 8.275], to: [13.2, 8.6], thickness: EXTERIOR, kind: "partial" },
  {
    from: [13.2, 8.6],
    to: [18, 8.6],
    thickness: EXTERIOR,
    kind: "partial",
    openings: [{ kind: "gap", at: 2.4, width: 3.2 }],
  },

  { from: [0, 4.245], to: [0, 8], thickness: 0.2, kind: "garden" },
  {
    from: [0, 8],
    to: [4.355, 8],
    thickness: 0.2,
    kind: "garden",
    openings: [{ kind: "gap", at: 3.3, width: 1.3 }],
  },
];

export type Dimension = { from: Point; to: Point; label: string };

const TOP_DIMENSION_Z = -1.35;

function horizontalDimension(x0: number, x1: number): Dimension {
  return { from: [x0, TOP_DIMENSION_Z], to: [x1, TOP_DIMENSION_Z], label: (x1 - x0).toFixed(2) };
}

/** Cotas de los paños del norte: son las medidas reales del dibujo. */
export const dimensions: Dimension[] = [
  horizontalDimension(0, 5),
  horizontalDimension(5, 9.4),
  horizontalDimension(9.4, 13.2),
  horizontalDimension(13.2, 18),
];

export function roomById(id: RoomId): Room {
  const room = rooms.find((candidate) => candidate.id === id);
  if (!room) throw new Error(`No existe el cuarto "${id}" en el plano`);
  return room;
}

export function centerOf({ x0, z0, x1, z1 }: Rect): Point {
  return [(x0 + x1) / 2, (z0 + z1) / 2];
}

export function roomAt(x: number, z: number): Room | undefined {
  return rooms.find(({ bounds: b }) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1);
}

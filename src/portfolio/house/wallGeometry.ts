import {
  ROOM_REACH,
  rooms,
  SILL_HEIGHT,
  WALL_HEIGHT,
  walls,
  type Opening,
  type Point,
  type Rect,
  type Wall,
  type WallKind,
} from "./plan";

export type WallPiece = { rect: Rect; height: number; kind: WallKind | "sill" };
export type Segment = { from: Point; to: Point };
export type DoorLeaf = { hinge: Point; closed: Point; open: Point; width: number };

const isHorizontal = ({ from, to }: Wall) => from[1] === to[1];

function lengthOf({ from, to }: Wall) {
  return Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1]);
}

/** Rectángulo de un tramo del muro, medido a lo largo de su eje. */
function rectAlong(wall: Wall, start: number, end: number, thickness = wall.thickness): Rect {
  const half = thickness / 2;
  const [x, z] = wall.from;
  return isHorizontal(wall)
    ? { x0: x + start, x1: x + end, z0: z - half, z1: z + half }
    : { x0: x - half, x1: x + half, z0: z + start, z1: z + end };
}

function pointAlong(wall: Wall, distance: number, offset = 0): Point {
  const [x, z] = wall.from;
  return isHorizontal(wall) ? [x + distance, z + offset] : [x + offset, z + distance];
}

function solidPieces(wall: Wall): WallPiece[] {
  const half = wall.thickness / 2;
  const height = WALL_HEIGHT[wall.kind];
  const openings = [...(wall.openings ?? [])].sort((a, b) => a.at - b.at);
  const pieces: WallPiece[] = [];
  let cursor = -half;
  for (const { at, width } of openings) {
    pieces.push({ rect: rectAlong(wall, cursor, at - width / 2), height, kind: wall.kind });
    cursor = at + width / 2;
  }
  pieces.push({ rect: rectAlong(wall, cursor, lengthOf(wall) + half), height, kind: wall.kind });
  return pieces;
}

function openingsOf(kind: Opening["kind"]) {
  return walls.flatMap((wall) =>
    (wall.openings ?? []).filter((opening) => opening.kind === kind).map((opening) => ({ wall, opening })),
  );
}

const PANE_THICKNESS = 0.05;

function windowRects(thickness?: number): Rect[] {
  return openingsOf("window").map(({ wall, opening }) =>
    rectAlong(wall, opening.at - opening.width / 2, opening.at + opening.width / 2, thickness),
  );
}

export const windowPanes: Rect[] = windowRects(PANE_THICKNESS);

export const wallPieces: WallPiece[] = [
  ...walls.flatMap(solidPieces),
  ...windowRects().map((rect): WallPiece => ({ rect, height: SILL_HEIGHT, kind: "sill" })),
];

/**
 * Los muros se parten en el borde de cada cuarto con dos cortes casi pegados: así un cuarto puede
 * levantarse solo y la cara del corte queda vertical y entintada.
 */
const CUT = 0.0015;
const cutOffsets = [-ROOM_REACH - CUT, -ROOM_REACH + CUT, ROOM_REACH - CUT, ROOM_REACH + CUT];
const cutsAround = (edges: number[]) =>
  uniqueSorted(edges.flatMap((edge) => cutOffsets.map((offset) => edge + offset)));
const cutXs = cutsAround(rooms.flatMap(({ bounds }) => [bounds.x0, bounds.x1]));
const cutZs = cutsAround(rooms.flatMap(({ bounds }) => [bounds.z0, bounds.z1]));

/** Límites de cada tramo de [start, end] después de cortarlo en los bordes de cuarto. */
function spansBetween(start: number, end: number, cuts: number[]): [number, number][] {
  const stops = [start, ...cuts.filter((cut) => cut > start && cut < end), end];
  return stops.slice(1).map((stop, index) => [stops[index], stop]);
}

export function splitRect({ x0, x1, z0, z1 }: Rect): Rect[] {
  return spansBetween(x0, x1, cutXs).flatMap(([left, right]) =>
    spansBetween(z0, z1, cutZs).map(([top, bottom]) => ({ x0: left, x1: right, z0: top, z1: bottom })),
  );
}

export function splitSegment({ from, to }: Segment): Segment[] {
  return from[1] === to[1]
    ? spansBetween(from[0], to[0], cutXs).map(([a, b]) => ({ from: [a, from[1]], to: [b, from[1]] }))
    : spansBetween(from[1], to[1], cutZs).map(([a, b]) => ({ from: [from[0], a], to: [from[0], b] }));
}

export const doorLeaves: DoorLeaf[] = openingsOf("door").map(({ wall, opening }) => {
  const start = opening.at - opening.width / 2;
  return {
    hinge: pointAlong(wall, start),
    closed: pointAlong(wall, start + opening.width),
    open: pointAlong(wall, start, opening.width * (opening.swing ?? 1)),
    width: opening.width,
  };
});

export function doorArc({ hinge, closed, open }: DoorLeaf, steps = 14): Point[] {
  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = (step / steps) * (Math.PI / 2);
    const [towardsClosed, towardsOpen] = [Math.cos(angle), Math.sin(angle)];
    return [
      hinge[0] + (closed[0] - hinge[0]) * towardsClosed + (open[0] - hinge[0]) * towardsOpen,
      hinge[1] + (closed[1] - hinge[1]) * towardsClosed + (open[1] - hinge[1]) * towardsOpen,
    ] as const;
  });
}

/**
 * Contorno de la unión de varios rectángulos, sin costuras en los cruces de muros:
 * se marca una rejilla con las celdas ocupadas y solo quedan los bordes entre lleno y vacío.
 */
export function unionOutline(rects: Rect[]): Segment[] {
  const xs = uniqueSorted(rects.flatMap((rect) => [rect.x0, rect.x1]));
  const zs = uniqueSorted(rects.flatMap((rect) => [rect.z0, rect.z1]));
  const isFilled = (column: number, row: number) => {
    if (column < 0 || row < 0 || column >= xs.length - 1 || row >= zs.length - 1) return false;
    const x = (xs[column] + xs[column + 1]) / 2;
    const z = (zs[row] + zs[row + 1]) / 2;
    return rects.some((rect) => x > rect.x0 && x < rect.x1 && z > rect.z0 && z < rect.z1);
  };

  const horizontal = zs.flatMap((z, row) =>
    runs(xs.length - 1, (column) => isFilled(column, row - 1) !== isFilled(column, row)).map(
      ([start, end]): Segment => ({ from: [xs[start], z], to: [xs[end], z] }),
    ),
  );
  const vertical = xs.flatMap((x, column) =>
    runs(zs.length - 1, (row) => isFilled(column - 1, row) !== isFilled(column, row)).map(
      ([start, end]): Segment => ({ from: [x, zs[start]], to: [x, zs[end]] }),
    ),
  );
  return [...horizontal, ...vertical];
}

function uniqueSorted(values: number[]): number[] {
  return [...new Set(values.map((value) => Number(value.toFixed(4))))].sort((a, b) => a - b);
}

/** Tramos consecutivos de índices que cumplen la condición, como pares [inicio, fin). */
function runs(count: number, matches: (index: number) => boolean): [number, number][] {
  const found: [number, number][] = [];
  let start = -1;
  for (let index = 0; index <= count; index++) {
    const matched = index < count && matches(index);
    if (matched && start < 0) start = index;
    if (!matched && start >= 0) {
      found.push([start, index]);
      start = -1;
    }
  }
  return found;
}

import { BoxGeometry, BufferGeometry, ExtrudeGeometry, Float32BufferAttribute } from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { palette } from "../palette";
import { BASE_SLAB, furniture, PENDING_DESKS } from "../house/furniture";
import type { SheetLayout } from "../house/layout";
import { nameWords, type WordOutline } from "../house/nameOutline";
import {
  dimensions,
  HOUSE,
  ROOM_REACH,
  rooms,
  SILL_HEIGHT,
  WALL_HEIGHT,
  walls,
  type Dimension,
  type Point,
  type Rect,
} from "../house/plan";
import { box, type Part } from "../house/parts";
import { doorArc, doorLeaves, splitRect, splitSegment, unionOutline, wallPieces, windowPanes, type WallPiece } from "../house/wallGeometry";
import { SurfaceKind } from "./inkWorld";
import { buildModel, outlineOf, paint, type InkLine, type Model, type Vec3 } from "./modelBuilder";

const FLOOR_THICKNESS = 0.02;
const DOOR_HEIGHT = 1.1;
const WALL_LINE_WIDTH = 1.9;

/** Orden de la entrada: losa, muros de oeste a este, muebles y por último las cotas. */
const drawTurn = {
  slab: 0,
  wall: (x: number) => 0.02 + 0.4 * eastwardProgress(x),
  opening: (x: number) => 0.3 + 0.25 * eastwardProgress(x),
  furniture: (x: number) => 0.42 + 0.34 * eastwardProgress(x),
  dimension: (x: number) => 0.72 + 0.2 * eastwardProgress(x),
};

function eastwardProgress(x: number) {
  return Math.min(1, Math.max(0, (x - HOUSE.x0) / (HOUSE.x1 - HOUSE.x0)));
}

const at = ([x, z]: Point, y: number): Vec3 => [x, y, z];

function rectBox({ x0, x1, z0, z1 }: Rect, y: number, height: number): BufferGeometry {
  return new BoxGeometry(x1 - x0, height, z1 - z0).translate((x0 + x1) / 2, y + height / 2, (z0 + z1) / 2);
}

/** El corte del muro va relleno de tinta, como en cualquier plano. */
function wallSurface({ rect, height, kind }: WallPiece): BufferGeometry {
  const geometry = paint(rectBox(rect, 0, height), palette.plaster, SurfaceKind.lit);
  if (kind !== "built") return geometry;
  const normals = geometry.getAttribute("normal");
  const kinds = geometry.getAttribute("aKind");
  for (let vertex = 0; vertex < normals.count; vertex++) {
    if (normals.getY(vertex) > 0.5) kinds.setX(vertex, SurfaceKind.poche);
  }
  return geometry;
}

function splitWallSurfaces(piece: WallPiece): BufferGeometry[] {
  return splitRect(piece.rect).map((rect) => wallSurface({ ...piece, rect }));
}

function wallLines(kind: WallPiece["kind"], height: number): InkLine[] {
  const outline = unionOutline(wallPieces.filter((piece) => piece.kind === kind).map(({ rect }) => rect));
  const corners = new Map(outline.flatMap(({ from, to }) => [from, to]).map((point) => [point.join(), point]));
  const style = (x: number) => ({ turn: drawTurn.wall(x), width: kind === "sill" ? 1.2 : WALL_LINE_WIDTH });
  return [
    ...outline.flatMap(splitSegment).flatMap(({ from, to }) =>
      [0, height].map((y): InkLine => ({ from: at(from, y), to: at(to, y), ...style(from[0]) })),
    ),
    ...[...corners.values()].map((point): InkLine => ({ from: at(point, 0), to: at(point, height), ...style(point[0]) })),
  ];
}

const DASH = 0.26;

/** Los muros sin terminar anuncian en punteado la altura que tendrán. */
function futureWallLines(): InkLine[] {
  const height = WALL_HEIGHT.built;
  return walls
    .filter(({ kind }) => kind === "partial")
    .flatMap(({ from, to }): InkLine[] => {
      const style = { turn: drawTurn.wall(from[0]), dash: DASH, tone: 0.75 };
      return [
        { from: at(from, height), to: at(to, height), ...style },
        { from: at(from, WALL_HEIGHT.partial), to: at(from, height), ...style },
        { from: at(to, WALL_HEIGHT.partial), to: at(to, height), ...style },
      ];
    });
}

function pendingDeskLines(): InkLine[] {
  return PENDING_DESKS.flatMap(([x, z]) =>
    outlineOf(new BoxGeometry(0.78, 0.52, 0.46).translate(x, 0.26, z), { turn: drawTurn.furniture(x), dash: 0.14 }),
  );
}

function doors(): { parts: Part[]; lines: InkLine[] } {
  // La hoja arranca pasado el grueso del muro: pertenece entera al cuarto hacia el que abre.
  const skipped = ROOM_REACH + 0.01;
  const parts = doorLeaves.map(({ hinge, open, width }) => {
    const along = (axis: 0 | 1) =>
      hinge[axis] + ((open[axis] - hinge[axis]) / width) * ((width + skipped) / 2);
    const leafWidth = width - skipped;
    const alongX = hinge[1] === open[1];
    return box(
      [along(0), 0.02, along(1)],
      alongX ? [leafWidth, DOOR_HEIGHT, 0.06] : [0.06, DOOR_HEIGHT, leafWidth],
      palette.orange,
    );
  });
  const lines = doorLeaves.flatMap((leaf) => {
    const arc = doorArc(leaf);
    return arc.slice(1).map((point, index): InkLine => ({
      from: at(arc[index], FLOOR_THICKNESS + 0.01),
      to: at(point, FLOOR_THICKNESS + 0.01),
      turn: drawTurn.opening(leaf.hinge[0]),
      width: 1,
      tone: 0.6,
    }));
  });
  return { parts, lines };
}

function floors(): BufferGeometry[] {
  return rooms.map(({ bounds, floor }) => paint(rectBox(bounds, 0, FLOOR_THICKNESS), floor, SurfaceKind.lit));
}

function windowRailLines(): InkLine[] {
  return windowPanes.flatMap((pane) =>
    outlineOf(rectBox(pane, SILL_HEIGHT, WALL_HEIGHT.built - SILL_HEIGHT), {
      turn: drawTurn.opening(pane.x0),
      width: 1.1,
    }),
  );
}

export function buildHouse(): Model {
  const slab = buildModel([BASE_SLAB], () => ({ turn: drawTurn.slab, tone: 0.55 }));
  const furnishing = buildModel(Object.values(furniture).flat(), ({ at: [x] }) => ({ turn: drawTurn.furniture(x) }));
  const door = doors();
  const leaves = buildModel(door.parts, ({ at: [x] }) => ({ turn: drawTurn.opening(x) }));
  return {
    surface: mergeGeometries([
      slab.surface,
      ...floors(),
      ...wallPieces.flatMap(splitWallSurfaces),
      furnishing.surface,
      leaves.surface,
    ]),
    lines: [
      ...slab.lines,
      ...wallLines("built", WALL_HEIGHT.built),
      ...wallLines("partial", WALL_HEIGHT.partial),
      ...wallLines("garden", WALL_HEIGHT.garden),
      ...wallLines("sill", SILL_HEIGHT),
      ...futureWallLines(),
      ...pendingDeskLines(),
      ...windowRailLines(),
      ...furnishing.lines,
      ...leaves.lines,
      ...door.lines,
    ],
  };
}

export function buildWindowGlass(): BufferGeometry {
  return mergeGeometries(
    windowPanes.map((pane) =>
      paint(rectBox(pane, SILL_HEIGHT, WALL_HEIGHT.built - SILL_HEIGHT), "#FFE9A8", SurfaceKind.glow),
    ),
  );
}

const SPILL_LENGTH = 1.9;
const SPILL_SPREAD = 0.55;

/** Trapecios de luz frente a las ventanas del sur. */
export function buildWindowSpill(): BufferGeometry {
  const southPanes = windowPanes.filter((pane) => pane.x1 - pane.x0 > pane.z1 - pane.z0 && pane.z0 > 5);
  const quads = southPanes.map(({ x0, x1, z1 }) => {
    const start = z1 + 0.14;
    const end = start + SPILL_LENGTH;
    const corners = [
      [x0, start, 0, 0],
      [x0 - SPILL_SPREAD, end, 0, 1],
      [x1 + SPILL_SPREAD, end, 1, 1],
      [x1, start, 1, 0],
    ];
    const vertices = [0, 1, 2, 0, 2, 3].map((index) => corners[index]);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new Float32BufferAttribute(vertices.flatMap(([x, z]) => [x, 0.012, z]), 3));
    geometry.setAttribute("uv", new Float32BufferAttribute(vertices.flatMap(([, , u, v]) => [u, v]), 2));
    return geometry;
  });
  return mergeGeometries(quads);
}

export const NAME_HEIGHT = 0.55;
/** El suelo exterior queda por debajo de la losa de la casa. */
export const GROUND_Y = -0.12;

/** Letras de "Angel Solano" en la posición de la lámina, listas para levantarse con la casa. */
export function buildName({ words, nameSize }: SheetLayout): BufferGeometry {
  return mergeGeometries(
    nameWords.flatMap((word, index) => {
      const [x, z] = words[index];
      return extrudeWord(word).map((geometry) =>
        geometry
          .rotateX(Math.PI / 2)
          .scale(nameSize, 1, nameSize)
          .translate(x, GROUND_Y + NAME_HEIGHT, z),
      );
    }),
  );
}

function extrudeWord({ path }: WordOutline): BufferGeometry[] {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`);
  return paths.flatMap((shapePath) => shapePath.toShapes()).map((shape) => {
    const geometry = new ExtrudeGeometry(shape, { depth: NAME_HEIGHT, bevelEnabled: false, curveSegments: 10 });
    const painted = paint(geometry, palette.orange, SurfaceKind.glow);
    const normals = painted.getAttribute("normal");
    const kinds = painted.getAttribute("aKind");
    for (let vertex = 0; vertex < normals.count; vertex++) {
      if (Math.abs(normals.getZ(vertex)) > 0.5) kinds.setX(vertex, SurfaceKind.nameTop);
    }
    return painted;
  });
}

const DIMENSION_Y = GROUND_Y + 0.01;
const TICK = 0.13;
const DIMENSION_WIDTH = 1.1;

function dimensionLines({ from, to }: Pick<Dimension, "from" | "to">, extensionTo: number): InkLine[] {
  const style = { turn: drawTurn.dimension(from[0]), width: DIMENSION_WIDTH, tone: 0.8 };
  const tick = ([x, z]: Point): InkLine => ({
    from: [x - TICK, DIMENSION_Y, z + TICK],
    to: [x + TICK, DIMENSION_Y, z - TICK],
    ...style,
    width: 1.8,
  });
  const extension = ([x, z]: Point): InkLine => ({
    from: [x, DIMENSION_Y, z - 0.22],
    to: [x, DIMENSION_Y, extensionTo],
    ...style,
    tone: 0.4,
  });
  return [{ from: at(from, DIMENSION_Y), to: at(to, DIMENSION_Y), ...style }, tick(from), tick(to), extension(from), extension(to)];
}

export function buildHouseDimensions(): InkLine[] {
  return dimensions.flatMap((dimension) => dimensionLines(dimension, HOUSE.z0 - 0.2));
}

/** El nombre se acota como un muro más. */
export function buildNameDimension({ x0, x1, nameDimensionZ }: SheetLayout): InkLine[] {
  return dimensionLines({ from: [x0, nameDimensionZ], to: [x1, nameDimensionZ] }, nameDimensionZ + 0.3);
}

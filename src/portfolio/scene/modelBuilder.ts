import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  EdgesGeometry,
  Float32BufferAttribute,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix4,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Part } from "../house/parts";
import { SurfaceKind } from "./inkWorld";

export type Vec3 = readonly [number, number, number];

export type InkLine = {
  from: Vec3;
  to: Vec3;
  /** Momento de la entrada en que se traza, de 0 a 1. */
  turn?: number;
  /** 1 es tinta plena; menos, línea auxiliar. */
  tone?: number;
  /** Grosor en píxeles CSS. */
  width?: number;
  /** Largo del guion en metros; 0 es línea continua. */
  dash?: number;
};

export type Model = { surface: BufferGeometry; lines: InkLine[] };

const ROUND_SEGMENTS = 20;
/** Oculta las aristas verticales de los cilindros y conserva sus bordes. */
const EDGE_THRESHOLD_DEGREES = 25;
/** Las copas de los árboles muestran todas sus facetas, con línea más fina. */
const FACET_THRESHOLD_DEGREES = 1;
const facetStyle = { width: 0.8 };

function unitGeometry(shape: Part["shape"]): BufferGeometry {
  switch (shape) {
    case "box":
      return new BoxGeometry(1, 1, 1);
    case "cylinder":
      return new CylinderGeometry(0.5, 0.5, 1, ROUND_SEGMENTS);
    case "cone":
      return new ConeGeometry(0.5, 1, ROUND_SEGMENTS);
    case "ball":
      return new IcosahedronGeometry(0.5, 1);
  }
}

function partMatrix({ at: [x, y, z], size: [width, height, depth], turn = 0 }: Part): Matrix4 {
  return new Matrix4()
    .makeRotationY((turn * Math.PI) / 180)
    .setPosition(x, y + height / 2, z)
    .scale(new Vector3(width, height, depth));
}

export function paint(geometry: BufferGeometry, color: string, kind: number): BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  const count = flat.getAttribute("position").count;
  const { r, g, b } = new Color(color);
  const colors = new Float32Array(count * 3);
  for (let vertex = 0; vertex < count; vertex++) colors.set([r, g, b], vertex * 3);
  flat.setAttribute("color", new BufferAttribute(colors, 3));
  flat.setAttribute("aKind", new BufferAttribute(new Float32Array(count).fill(kind), 1));
  flat.deleteAttribute("uv");
  return flat;
}

type LineStyle = Omit<InkLine, "from" | "to">;

export function outlineOf(
  geometry: BufferGeometry,
  style: LineStyle = {},
  threshold = EDGE_THRESHOLD_DEGREES,
): InkLine[] {
  const edges = new EdgesGeometry(geometry, threshold).getAttribute("position").array;
  const lines: InkLine[] = [];
  for (let i = 0; i < edges.length; i += 6) {
    lines.push({
      from: [edges[i], edges[i + 1], edges[i + 2]],
      to: [edges[i + 3], edges[i + 4], edges[i + 5]],
      ...style,
    });
  }
  return lines;
}

/** Une las piezas en una sola malla pintada por vértice más la lista de sus aristas. */
export function buildModel(parts: Part[], lineStyle: (part: Part) => LineStyle = () => ({})): Model {
  const lines: InkLine[] = [];
  const surfaces = parts.map((part) => {
    const geometry = unitGeometry(part.shape).applyMatrix4(partMatrix(part));
    if (part.outlined !== false) {
      lines.push(
        ...(part.shape === "ball"
          ? outlineOf(geometry, { ...lineStyle(part), ...facetStyle }, FACET_THRESHOLD_DEGREES)
          : outlineOf(geometry, lineStyle(part))),
      );
    }
    return paint(geometry, part.color, part.glows ? SurfaceKind.glow : SurfaceKind.lit);
  });
  return { surface: mergeGeometries(surfaces), lines };
}

const DEFAULT_LINE_WIDTH = 1.35;

export function buildLineGeometry(lines: InkLine[]): InstancedBufferGeometry {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const style = lines.flatMap(({ turn = 0, tone = 1, width = DEFAULT_LINE_WIDTH, dash = 0 }) => [
    turn,
    tone,
    width,
    dash,
  ]);
  const instanced = (values: number[], itemSize: number) =>
    new InstancedBufferAttribute(new Float32Array(values), itemSize);
  geometry.setAttribute("aStart", instanced(lines.flatMap((line) => [...line.from]), 3));
  geometry.setAttribute("aEnd", instanced(lines.flatMap((line) => [...line.to]), 3));
  geometry.setAttribute("aStyle", instanced(style, 4));
  geometry.instanceCount = lines.length;
  return geometry;
}

import { ExtrudeGeometry, Shape } from "three";
import { palette } from "../palette";
import { SurfaceKind } from "./inkWorld";
import { outlineOf, paint, type Model } from "./modelBuilder";

/** Figuras planas recortadas (corazón, globo y visto bueno) que no salen de primitivas. */

const DRAWN_LAST = { turn: 0.8 };
const CURVE_SEGMENTS = 8;

function cutOut(shape: Shape, depth: number, color: string): Model {
  const geometry = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: CURVE_SEGMENTS });
  geometry.translate(0, 0, -depth / 2);
  return { lines: outlineOf(geometry, DRAWN_LAST), surface: paint(geometry, color, SurfaceKind.sticker) };
}

export function buildHeart(size: number): Model {
  const shape = new Shape();
  const at = (x: number, y: number) => [x * size, y * size] as const;
  shape.moveTo(...at(0, -0.5));
  shape.bezierCurveTo(...at(-0.25, -0.25), ...at(-0.55, -0.02), ...at(-0.55, 0.22));
  shape.bezierCurveTo(...at(-0.55, 0.52), ...at(-0.14, 0.58), ...at(0, 0.26));
  shape.bezierCurveTo(...at(0.14, 0.58), ...at(0.55, 0.52), ...at(0.55, 0.22));
  shape.bezierCurveTo(...at(0.55, -0.02), ...at(0.25, -0.25), ...at(0, -0.5));
  return cutOut(shape, size * 0.32, palette.orange);
}

export function buildCheck(size: number, color: string): Model {
  const shape = new Shape();
  const at = (x: number, y: number) => [x * size, y * size] as const;
  shape.moveTo(...at(-0.5, 0.02));
  shape.lineTo(...at(-0.32, 0.2));
  shape.lineTo(...at(-0.12, 0));
  shape.lineTo(...at(0.34, 0.46));
  shape.lineTo(...at(0.52, 0.28));
  shape.lineTo(...at(-0.12, -0.36));
  shape.closePath();
  return cutOut(shape, 0.04, color);
}

type BubbleShape = { width: number; height: number; color: string; tailSide: -1 | 1 };

/** Globo con el origen en la punta de la cola, para que crezca desde quien habla. */
export function buildBubble({ width, height, color, tailSide }: BubbleShape): Model {
  const radius = Math.min(height / 2, 0.16);
  const tail = 0.18;
  const [left, right] = tailSide < 0 ? [-0.22, width - 0.22] : [0.22 - width, 0.22];
  const [bottom, top] = [tail, tail + height];
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.12, bottom);
  shape.lineTo(right - radius, bottom);
  shape.quadraticCurveTo(right, bottom, right, bottom + radius);
  shape.lineTo(right, top - radius);
  shape.quadraticCurveTo(right, top, right - radius, top);
  shape.lineTo(left + radius, top);
  shape.quadraticCurveTo(left, top, left, top - radius);
  shape.lineTo(left, bottom + radius);
  shape.quadraticCurveTo(left, bottom, left + radius, bottom);
  shape.lineTo(-0.06, bottom);
  shape.closePath();
  return cutOut(shape, 0.09, color);
}

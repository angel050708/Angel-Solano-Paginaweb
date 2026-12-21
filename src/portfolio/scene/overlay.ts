import { Vector3, type OrthographicCamera } from "three";
import { orientationOf } from "../house/layout";
import { centerOf, roomAt, roomById, type RoomId } from "../house/plan";
import type { Journey } from "../journey/journey";
import type { StopId } from "../journey/shots";
import type { Director } from "./director";
import type { OverlayElements } from "./overlayElements";

/** Punto de cada cuarto al que apunta la línea guía. */
const leaderTargets: Partial<Record<StopId, readonly [number, number, number]>> = {
  roomify: [3.1, 1.25, 1.55],
  social: [8.3, 1.5, 0.45],
  mensajes: [10.2, 0.92, 1.65],
  elecciones: [11.4, 1, 6.6],
  flota: [14.24, 0.76, 5.71],
  academico: [16.5, 1.3, 0.5],
  patio: [1.6, 0.12, 5.4],
};

const LEADER_LAMBDA = 5;
const DOT_APPEARS_AT = 0.9;
const PORTRAIT_GAP = 14;

type ScreenPoint = { x: number; y: number };

/** Proyecta puntos de la maqueta a la pantalla y coloca sobre ellos la línea guía y el rótulo. */
export class OverlayProjector {
  private leaderProgress = 0;
  private drawnSource: HTMLElement | null = null;
  private scratch = new Vector3();
  private facing = new Vector3();

  constructor(
    private readonly elements: OverlayElements,
    private readonly journey: Journey,
    private readonly director: Director,
  ) {}

  update(camera: OrthographicCamera, delta: number) {
    const { journey } = this;
    journey.pickRoom = (x, y) => this.pickRoom(x, y, camera);
    this.hoverRoom(journey.pointerOnHouse ? this.pickRoom(journey.pointer.x, journey.pointer.y, camera) : null);
    this.drawLeader(camera, delta);
    this.moveRoomTag(camera);
  }

  private toScreen(point: readonly [number, number, number], camera: OrthographicCamera): ScreenPoint {
    const { width, height } = this.journey.viewport;
    this.scratch.set(...point).project(camera);
    return { x: (this.scratch.x * 0.5 + 0.5) * width, y: (0.5 - this.scratch.y * 0.5) * height };
  }

  /** Intersección del puntero con el piso: basta aritmética, no hace falta un raycaster. */
  private pickRoom(pointerX: number, pointerY: number, camera: OrthographicCamera): RoomId | null {
    const origin = this.scratch.set(pointerX, -pointerY, -1).unproject(camera);
    const direction = camera.getWorldDirection(this.facing);
    const distance = -origin.y / direction.y;
    return roomAt(origin.x + direction.x * distance, origin.z + direction.z * distance)?.id ?? null;
  }

  private hoverRoom(room: RoomId | null) {
    const { journey, elements } = this;
    if (journey.hovered === room) return;
    journey.hovered = room;
    if (elements.surface) elements.surface.style.cursor = room ? "pointer" : "";
    if (elements.roomTag && room) elements.roomTag.textContent = journey.roomNames?.[room] ?? "";
  }

  private drawLeader(camera: OrthographicCamera, delta: number) {
    const { leader, leaderDot } = this.elements;
    if (!leader || !leaderDot) return;
    const { active, leaderSource } = this.journey;
    const target = leaderTargets[active];
    if (this.drawnSource !== leaderSource) {
      this.drawnSource = leaderSource;
      this.leaderProgress = 0;
    }
    const visible = leaderSource !== null && target !== undefined;
    leader.style.opacity = visible ? "1" : "0";
    leaderDot.style.opacity = visible && this.leaderProgress > DOT_APPEARS_AT ? "1" : "0";
    if (!visible) return;

    this.leaderProgress = 1 + (this.leaderProgress - 1) * Math.exp(-LEADER_LAMBDA * delta);
    const end = this.toScreen([target[0], target[1] * (1 - this.director.flatness), target[2]], camera);
    const path = leaderPath(leaderSource.getBoundingClientRect(), end, this.journey);
    leader.setAttribute("points", toPointList(trimPath(path, this.leaderProgress)));
    leaderDot.setAttribute("cx", end.x.toFixed(1));
    leaderDot.setAttribute("cy", end.y.toFixed(1));
  }

  private moveRoomTag(camera: OrthographicCamera) {
    const { roomTag } = this.elements;
    if (!roomTag) return;
    const { hovered, active } = this.journey;
    const shown = hovered !== null && hovered !== active && active !== "lamina";
    roomTag.style.opacity = shown ? "1" : "0";
    if (!shown) return;
    const [centerX, centerZ] = centerOf(roomById(hovered).bounds);
    const { x, y } = this.toScreen([centerX, 0, centerZ], camera);
    roomTag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
  }
}

/** La línea subraya el título completo y desde ahí quiebra hacia el cuarto. */
function leaderPath(heading: DOMRect, end: ScreenPoint, { viewport }: Journey): ScreenPoint[] {
  if (orientationOf(viewport.width, viewport.height) === "portrait") {
    const y = heading.top - PORTRAIT_GAP;
    const elbow = Math.max(heading.left + 24, end.x - Math.max(0, y - end.y) * 0.35);
    return [{ x: heading.left, y }, { x: elbow, y }, end];
  }
  const y = heading.bottom;
  const textIsLeft = heading.left + heading.width / 2 < viewport.width / 2;
  return textIsLeft
    ? [{ x: heading.left, y }, { x: heading.right, y }, end]
    : [{ x: heading.right, y }, { x: heading.left, y }, end];
}

/** Recorta la polilínea a la fracción dada de su longitud. */
function trimPath(points: ScreenPoint[], progress: number): ScreenPoint[] {
  const lengths = points.slice(1).map((point, i) => Math.hypot(point.x - points[i].x, point.y - points[i].y));
  let remaining = lengths.reduce((sum, length) => sum + length, 0) * progress;
  const trimmed = [points[0]];
  for (let i = 0; i < lengths.length && remaining > 0; i++) {
    const t = Math.min(1, remaining / (lengths[i] || 1));
    trimmed.push({
      x: points[i].x + (points[i + 1].x - points[i].x) * t,
      y: points[i].y + (points[i + 1].y - points[i].y) * t,
    });
    remaining -= lengths[i];
  }
  return trimmed;
}

function toPointList(points: ScreenPoint[]) {
  return points.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

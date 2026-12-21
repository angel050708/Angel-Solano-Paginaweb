import type { RoomId } from "../house/plan";
import type { RoomNames } from "../house/roomNames";
import { buildStops, type StopId, type View, type Viewport } from "./shots";

const INITIAL_VIEWPORT: Viewport = { width: 1440, height: 900, heroHeight: 900 };

type ScreenPosition = { clientX: number; clientY: number };

/**
 * Estado que el DOM escribe y la escena lee en cada cuadro.
 * Vive fuera de React a propósito: cambia 60 veces por segundo.
 */
export class Journey {
  /** Vista a la que apunta el scroll; la cámara la persigue con inercia. */
  readonly target: View = { ...buildStops(INITIAL_VIEWPORT)[0].arrive };
  viewport: Viewport = { ...INITIAL_VIEWPORT };
  active: StopId = "lamina";
  hovered: RoomId | null = null;
  planView = false;
  /** Rótulos en el idioma actual; los pone React al cambiar de idioma. */
  roomNames: RoomNames | null = null;
  /** Puntero en [-1, 1] desde el centro de la pantalla. */
  readonly pointer = { x: 0, y: 0 };
  /** Falso cuando el puntero está sobre texto o controles, o si es táctil. */
  pointerOnHouse = false;
  /** Título visible del que sale la línea guía; null mientras la cámara viaja. */
  leaderSource: HTMLElement | null = null;
  /** Cuarto bajo un punto de la pantalla. Lo aporta la escena cuando ya está montada. */
  pickRoom: ((x: number, y: number) => RoomId | null) | null = null;

  setRoomNames(roomNames: RoomNames) {
    this.roomNames = roomNames;
  }

  setPlanView(planView: boolean) {
    this.planView = planView;
  }

  trackPointer({ clientX, clientY }: ScreenPosition, onHouse: boolean) {
    this.pointer.x = (clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = (clientY / window.innerHeight) * 2 - 1;
    this.pointerOnHouse = onHouse;
  }

  releasePointer() {
    this.pointerOnHouse = false;
  }

  roomUnderPointer(): RoomId | null {
    return this.pickRoom?.(this.pointer.x, this.pointer.y) ?? null;
  }

  arriveAt(stop: StopId) {
    this.active = stop;
  }
}

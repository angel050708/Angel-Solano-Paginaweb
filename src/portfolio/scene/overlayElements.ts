/**
 * Elementos HTML y SVG que siguen a la maqueta: los crea React y los mueve la escena.
 * Va aparte de overlay.ts para que la página no cargue three.js antes de tiempo.
 */
export class OverlayElements {
  /** Recibe el cursor de mano cuando hay un cuarto debajo del puntero. */
  surface: HTMLElement | null = null;
  leader: SVGPolylineElement | null = null;
  leaderDot: SVGCircleElement | null = null;
  roomTag: HTMLElement | null = null;

  readonly attachSurface = (element: HTMLElement | null) => {
    this.surface = element;
  };
  readonly attachLeader = (element: SVGPolylineElement | null) => {
    this.leader = element;
  };
  readonly attachLeaderDot = (element: SVGCircleElement | null) => {
    this.leaderDot = element;
  };
  readonly attachRoomTag = (element: HTMLElement | null) => {
    this.roomTag = element;
  };
}

import { projects } from "@/content/facts";
import { HOUSE, roomById, rooms, WALL_HEIGHT, type Rect, type RoomId } from "../house/plan";
import { orientationOf, placeSheet, sheets, type Orientation } from "../house/layout";

/** Paradas del recorrido, en el orden en que aparecen al bajar. */
export type StopId = "lamina" | "casa" | "servicios" | RoomId | "leyenda" | "notas" | "noche";

/** Todo lo que el scroll puede mover, como números para poder interpolarlos. */
export type View = {
  focusX: number;
  focusZ: number;
  /** Desplazamiento del foco respecto al centro de la pantalla, en píxeles. */
  shiftX: number;
  shiftY: number;
  logZoom: number;
  azimuth: number;
  elevation: number;
  rise: number;
  dusk: number;
  /** Lámparas de toda la casa. */
  lamps: number;
  /** Presencia del nombre dibujado en el suelo. */
  name: number;
  /** 1 cuando toca encender el sable del estudio. */
  saber: number;
  /** Cuánto se aplana y se borra lo que rodea al cuarto activo. */
  focus: number;
};

export type Viewport = { width: number; height: number; heroHeight: number };

type TextSide = "left" | "right" | "none";

type Shot = {
  rect: Rect;
  azimuth: number;
  elevation: number;
  textSide: TextSide;
  /** Texto largo: en vertical el dibujo cede casi toda la pantalla. */
  dense?: boolean;
  /** Fracción de la zona libre que ocupa el encuadre. */
  fill: number;
  rise: number;
  dusk: number;
  lamps: number;
  focus: number;
};

export const PLAN_ELEVATION = 90;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

const roomShot = (id: RoomId, shot: Pick<Shot, "azimuth" | "elevation" | "textSide" | "dusk">): Shot => ({
  rect: roomById(id).bounds,
  fill: 1,
  rise: 1,
  lamps: 0,
  focus: 1,
  ...shot,
});

const WHOLE_HOUSE: Rect = { x0: HOUSE.x0, z0: HOUSE.z0, x1: HOUSE.x1, z1: HOUSE.z1 };

const nightPlan: Shot = {
  rect: WHOLE_HOUSE,
  azimuth: 0,
  elevation: PLAN_ELEVATION,
  textSide: "left",
  dense: true,
  fill: 1,
  rise: 0,
  dusk: 1,
  lamps: 0,
  focus: 0,
};

const shots: Record<Exclude<StopId, "lamina" | "casa" | "noche">, Shot> = {
  servicios: { ...nightPlan, dense: false, azimuth: 32, elevation: 42, rise: 1, dusk: 0 },
  roomify: roomShot("roomify", { azimuth: 38, elevation: 40, textSide: "left", dusk: 0 }),
  social: roomShot("social", { azimuth: -30, elevation: 41, textSide: "right", dusk: 0.08 }),
  mensajes: roomShot("mensajes", { azimuth: 34, elevation: 38, textSide: "left", dusk: 0.25 }),
  elecciones: roomShot("elecciones", { azimuth: -34, elevation: 38, textSide: "right", dusk: 0.5 }),
  flota: roomShot("flota", { azimuth: 36, elevation: 44, textSide: "left", dusk: 0.78 }),
  academico: roomShot("academico", { azimuth: -32, elevation: 38, textSide: "right", dusk: 0.92 }),
  patio: roomShot("patio", { azimuth: 34, elevation: 40, textSide: "left", dusk: 1 }),
  estudio: roomShot("estudio", { azimuth: -26, elevation: 34, textSide: "left", dusk: 1 }),
  leyenda: nightPlan,
  notas: { ...nightPlan, textSide: "right" },
};

type Region = { centerX: number; centerY: number; width: number; height: number };

/** Zona de la pantalla que el texto deja libre, en fracciones. */
function freeRegion({ textSide: side, dense }: Shot, orientation: Orientation): Region {
  if (orientation === "portrait") {
    if (dense) return { centerX: 0.5, centerY: 0.2, width: 0.8, height: 0.13 };
    return side === "none"
      ? { centerX: 0.5, centerY: 0.5, width: 1.02, height: 0.8 }
      : { centerX: 0.5, centerY: 0.31, width: 0.92, height: 0.42 };
  }
  if (side === "none") return { centerX: 0.5, centerY: 0.5, width: 0.94, height: 0.84 };
  return { centerX: side === "left" ? 0.695 : 0.305, centerY: 0.52, width: 0.52, height: 0.78 };
}

function projectedSize({ x0, x1, z0, z1 }: Rect, azimuth: number, elevation: number) {
  const [width, depth] = [x1 - x0, z1 - z0];
  const [cos, sin] = [Math.abs(Math.cos(radians(azimuth))), Math.abs(Math.sin(radians(azimuth)))];
  return {
    width: width * cos + depth * sin,
    height:
      (width * sin + depth * cos) * Math.sin(radians(elevation)) +
      WALL_HEIGHT.built * Math.cos(radians(elevation)),
  };
}

function frame(shot: Shot, { width, height }: Viewport): View {
  const region = freeRegion(shot, orientationOf(width, height));
  const size = projectedSize(shot.rect, shot.azimuth, shot.elevation);
  const zoom = shot.fill * Math.min((region.width * width) / size.width, (region.height * height) / size.height);
  const wallLift = (WALL_HEIGHT.built / 2) * Math.cos(radians(shot.elevation)) * zoom;
  return {
    focusX: (shot.rect.x0 + shot.rect.x1) / 2,
    focusZ: (shot.rect.z0 + shot.rect.z1) / 2,
    shiftX: (region.centerX - 0.5) * width,
    shiftY: (region.centerY - 0.5) * height + wallLift * shot.rise,
    logZoom: Math.log(zoom),
    azimuth: shot.azimuth,
    elevation: shot.elevation,
    rise: shot.rise,
    dusk: shot.dusk,
    lamps: shot.lamps,
    name: 0,
    saber: 0,
    focus: shot.focus,
  };
}

/** La lámina inicial tiene que caer exactamente sobre el <h1>, así que sale de la misma cuenta que el CSS. */
function sheetView({ width, height, heroHeight }: Viewport): View {
  const sheet = sheets[orientationOf(width, height)];
  const { unit, left, top } = placeSheet(sheet, width, heroHeight);
  const [focusX, focusZ] = [(sheet.x0 + sheet.x1) / 2, (sheet.z0 + sheet.z1) / 2];
  return {
    ...frame({ ...nightPlan, dusk: 0 }, { width, height, heroHeight }),
    focusX,
    focusZ,
    shiftX: left + (focusX - sheet.x0) * unit - width / 2,
    shiftY: top + (focusZ - sheet.z0) * unit - height / 2,
    logZoom: Math.log(unit),
    name: 1,
  };
}

/** Casa completa con el nombre levantado delante; es el mismo encuadre de día y de noche. */
function houseView(viewport: Viewport, light: Pick<Shot, "dusk" | "lamps">): View {
  const orientation = orientationOf(viewport.width, viewport.height);
  const sheet = sheets[orientation];
  const [azimuth, elevation, fill] = orientation === "landscape" ? [30, 38, 1.06] : [24, 54, 0.98];
  const rect: Rect = { x0: sheet.x0, x1: sheet.x1, z0: HOUSE.z0, z1: sheet.z1 };
  const shot: Shot = { ...nightPlan, dense: false, textSide: "none", rise: 1, rect, azimuth, elevation, fill, ...light };
  return { ...frame(shot, viewport), name: 1 };
}

/** Durante cada parada la cámara no se congela: gira unos grados con el scroll. */
const DRIFT_DEGREES = 7;

export type Stop = { id: StopId; arrive: View; leave: View };

export function buildStops(viewport: Viewport): Stop[] {
  const still = (id: StopId, view: View): Stop => ({ id, arrive: view, leave: view });
  const drifting = (id: keyof typeof shots): Stop => {
    const view = frame(shots[id], viewport);
    return { id, arrive: view, leave: { ...view, azimuth: view.azimuth - Math.sign(view.azimuth) * DRIFT_DEGREES } };
  };
  return [
    still("lamina", sheetView(viewport)),
    still("casa", houseView(viewport, { dusk: 0, lamps: 0 })),
    drifting("servicios"),
    ...projects.map(({ id }) => drifting(id)),
    drifting("patio"),
    still("leyenda", frame(shots.leyenda, viewport)),
    still("notas", frame(shots.notas, viewport)),
    { id: "noche", arrive: houseView(viewport, { dusk: 1, lamps: 1 }), leave: { ...frame(shots.estudio, viewport), lamps: 1, saber: 1 } },
  ];
}

/** Cuarto que protagoniza una parada, si lo hay. */
export function roomOfStop(stop: StopId): RoomId | null {
  if (stop === "noche") return "estudio";
  return rooms.find(({ id }) => id === stop)?.id ?? null;
}

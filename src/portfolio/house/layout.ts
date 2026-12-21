import type { Point } from "./plan";
import { CAP_HEIGHT_EM, nameWords } from "./nameOutline";

/** Composición de la lámina inicial, en las mismas unidades que la casa. */
export type SheetLayout = {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  nameSize: number;
  /** Inicio de la línea base de "Angel" y de "Solano". */
  words: [Point, Point];
  nameDimensionZ: number;
  /** Margen mínimo alrededor de la lámina, en píxeles. */
  margin: { x: number; top: number; bottom: number };
};

const [angel, solano] = nameWords;
const WORD_GAP_EM = 0.225;
const NAME_TOP_Z = 9.65;

function landscapeSheet(): SheetLayout {
  const [x0, x1] = [-6, 18];
  const nameSize = (x1 - x0) / (angel.widthEm + WORD_GAP_EM + solano.widthEm);
  const baseline = NAME_TOP_Z + CAP_HEIGHT_EM * nameSize;
  return {
    x0,
    x1,
    z0: -1.75,
    z1: baseline + 0.18 * nameSize,
    nameSize,
    words: [
      [x0, baseline],
      [x0 + (angel.widthEm + WORD_GAP_EM) * nameSize, baseline],
    ],
    nameDimensionZ: 9.32,
    margin: { x: 44, top: 62, bottom: 14 },
  };
}

function portraitSheet(): SheetLayout {
  const [x0, x1] = [-0.5, 18.5];
  const nameSize = (x1 - x0) / solano.widthEm;
  const firstBaseline = NAME_TOP_Z + 0.75 + CAP_HEIGHT_EM * nameSize;
  const secondBaseline = firstBaseline + 0.87 * nameSize;
  return {
    x0,
    x1,
    z0: -1.75,
    z1: secondBaseline + 0.1 * nameSize,
    nameSize,
    words: [
      [x0, firstBaseline],
      [x0, secondBaseline],
    ],
    nameDimensionZ: 9.55,
    margin: { x: 18, top: 70, bottom: 340 },
  };
}

export const sheets = { landscape: landscapeSheet(), portrait: portraitSheet() };
export type Orientation = keyof typeof sheets;

/** Debe coincidir con la media query de Hero.module.css. */
export function orientationOf(width: number, height: number): Orientation {
  return width > height ? "landscape" : "portrait";
}

export type SheetPlacement = { unit: number; left: number; top: number };

/** Píxeles por metro y esquina de la lámina dentro de la portada. CSS repite esta misma cuenta. */
export function placeSheet(sheet: SheetLayout, width: number, height: number): SheetPlacement {
  const { margin } = sheet;
  const [sheetWidth, sheetHeight] = [sheet.x1 - sheet.x0, sheet.z1 - sheet.z0];
  const freeHeight = height - margin.top - margin.bottom;
  const unit = Math.min((width - 2 * margin.x) / sheetWidth, freeHeight / sheetHeight);
  return { unit, left: (width - sheetWidth * unit) / 2, top: margin.top };
}

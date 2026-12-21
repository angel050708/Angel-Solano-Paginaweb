/** Pieza primitiva de la maqueta. El mismo dato dibuja el símbolo 2D y el volumen 3D. */
export type Part = {
  shape: "box" | "cylinder" | "cone" | "ball";
  /** Centro en planta y altura de la base: [x, y, z]. */
  at: readonly [number, number, number];
  /** Ancho, alto y fondo. */
  size: readonly [number, number, number];
  color: string;
  /** Giro en planta, en grados. */
  turn?: number;
  /** Se enciende de noche. */
  glows?: boolean;
  /** Las piezas muy pequeñas van sin contorno para no ensuciar el dibujo. */
  outlined?: boolean;
};

type Size = Part["size"];
type Position = Part["at"];
type PartOptions = Pick<Part, "turn" | "glows" | "outlined">;

const partOf =
  (shape: Part["shape"]) =>
  (at: Position, size: Size, color: string, options: PartOptions = {}): Part => ({ shape, at, size, color, ...options });

export const box = partOf("box");
export const cylinder = partOf("cylinder");
export const cone = partOf("cone");
export const ball = partOf("ball");

/** Coloca un mueble definido alrededor del origen en su sitio, girado en planta. */
export function place(parts: Part[], [x, y, z]: Position, turn = 0): Part[] {
  const angle = (turn * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return parts.map((part) => ({
    ...part,
    at: [x + part.at[0] * cos + part.at[2] * sin, y + part.at[1], z - part.at[0] * sin + part.at[2] * cos],
    turn: (part.turn ?? 0) + turn,
  }));
}

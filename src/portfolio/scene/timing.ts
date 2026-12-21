export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Avance de 0 a 1 entre dos instantes de un ciclo. */
export const progressBetween = (time: number, start: number, end: number) => clamp01((time - start) / (end - start));

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t: number) => t * t * t;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Llega con un rebote corto, como una pieza que encaja. */
export function easeOutBack(t: number) {
  const overshoot = 1.4;
  return 1 + (overshoot + 1) * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
}

/** Escala mínima para "oculto": con cero exacto las normales dejan de ser válidas. */
export const HIDDEN_SCALE = 0.001;

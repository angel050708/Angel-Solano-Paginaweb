/** Paleta de docs/direccion-creativa.md más los tintes derivados que pide la maqueta. */
export const palette = {
  paper: "#DDE5E1",
  ink: "#1F2A6B",
  orange: "#FF7A1A",
  butter: "#FFD15C",
  pool: "#1D8A8A",
  night: "#141A45",

  plaster: "#FFF6E6",
  concrete: "#C3CEC9",
  orangeDeep: "#E25F0B",
  poolLight: "#7CC4BE",
  inkSoft: "#4A56A6",
  saber: "#7DF5E8",
} as const;

export type SkyStop = { at: number; sky: string; line: string; wallTop: string };

/** Cielo, línea y corte de muro conforme anochece (`dusk` de 0 a 1). */
export const skyStops: SkyStop[] = [
  { at: 0, sky: palette.paper, line: palette.ink, wallTop: palette.ink },
  { at: 0.25, sky: "#EBDDBB", line: palette.ink, wallTop: palette.ink },
  { at: 0.5, sky: "#FFB27A", line: palette.ink, wallTop: palette.ink },
  { at: 0.75, sky: "#4B3B7C", line: "#151A4A", wallTop: "#232C70" },
  { at: 1, sky: palette.night, line: "#0B0F30", wallTop: "#33409A" },
];

import type { CSSProperties } from "react";
import { person } from "@/content/facts";
import { useContent } from "@/content/language";
import { sheets } from "../house/layout";
import { NAME_TRACKING_EM, nameWords } from "../house/nameOutline";
import { dimensions, HOUSE, rooms, type Point } from "../house/plan";
import { roomAnchor, roomNamesIn } from "../house/roomNames";
import { PlanDrawing } from "../plan2d/PlanDrawing";
import styles from "./Hero.module.css";

/** Las dos orientaciones viajan como variables y la media query elige: así el HTML sirve sin JavaScript. */
function perOrientation(name: string, landscape: number, portrait: number) {
  return { [`--${name}-landscape`]: landscape, [`--${name}-portrait`]: portrait };
}

const { landscape, portrait } = sheets;

const sheetStyle = {
  ...perOrientation("x0", landscape.x0, portrait.x0),
  ...perOrientation("z0", landscape.z0, portrait.z0),
  ...perOrientation("sheet-width", landscape.x1 - landscape.x0, portrait.x1 - portrait.x0),
  ...perOrientation("sheet-height", landscape.z1 - landscape.z0, portrait.z1 - portrait.z0),
  ...perOrientation("name-size", landscape.nameSize, portrait.nameSize),
  "--margin-x-landscape": `${landscape.margin.x}px`,
  "--margin-x-portrait": `${portrait.margin.x}px`,
  "--margin-top-landscape": `${landscape.margin.top}px`,
  "--margin-top-portrait": `${portrait.margin.top}px`,
  "--margin-bottom-landscape": `${landscape.margin.bottom}px`,
  "--margin-bottom-portrait": `${portrait.margin.bottom}px`,
  "--name-tracking": `${NAME_TRACKING_EM}em`,
} as CSSProperties;

const markAt = ([x, z]: Point) => ({ "--x": x, "--z": z }) as CSSProperties;

const wordStyle = (index: 0 | 1) =>
  ({
    ...perOrientation("word-x", landscape.words[index][0], portrait.words[index][0]),
    ...perOrientation("word-z", landscape.words[index][1], portrait.words[index][1]),
  }) as CSSProperties;

const nameDimensionStyle = {
  ...perOrientation("word-x", (landscape.x0 + landscape.x1) / 2, (portrait.x0 + portrait.x1) / 2),
  ...perOrientation("word-z", landscape.nameDimensionZ, portrait.nameDimensionZ),
} as CSSProperties;

/** Hueco libre de cada cuarto donde cabe su rótulo sin pisar los muebles. */
const labelSpots: Record<(typeof rooms)[number]["id"], Point> = {
  roomify: [2.55, 0.42],
  social: [7.2, 1.25],
  mensajes: [11.3, 0.5],
  elecciones: [10.9, 7.4],
  flota: [15.6, 8.12],
  academico: [15.3, 0.95],
  patio: [1.25, 5.95],
  estudio: [6.75, 7.55],
};

const PLAN_MARGIN = 0.5;
const DIMENSIONS_MARGIN = 1.15;
const planView = {
  x0: HOUSE.x0 - PLAN_MARGIN,
  z0: HOUSE.z0 - DIMENSIONS_MARGIN,
  x1: HOUSE.x1 + PLAN_MARGIN,
  z1: HOUSE.z1 + PLAN_MARGIN,
};

const planStyle = {
  ...markAt([planView.x0, planView.z0]),
  "--plan-width": planView.x1 - planView.x0,
} as CSSProperties;

export function Hero({ showDrawing }: { showDrawing: boolean }) {
  const content = useContent();
  const roomNames = roomNamesIn(content);
  const drawing = (
    <div className={styles.plan} style={planStyle}>
      <PlanDrawing view={planView} withDimensions />
    </div>
  );
  return (
    <section id="inicio" className={styles.hero} data-stop="lamina" tabIndex={-1}>
      <div className={styles.sheet} style={sheetStyle} data-sheet>
        {showDrawing ? drawing : <noscript>{drawing}</noscript>}
        <h1 className={styles.name} aria-label={person.name}>
          {nameWords.map(({ text }, index) => (
            <span key={text} className={styles.word} style={wordStyle(index as 0 | 1)} aria-hidden="true">
              {text}
            </span>
          ))}
        </h1>
        <p className={styles.role} style={nameDimensionStyle}>
          {content.role}
        </p>
        <div className={styles.dimensions} aria-hidden="true">
          {dimensions.map(({ from, to, label }) => (
            <span key={from.join()} style={markAt([(from[0] + to[0]) / 2, from[1]])}>
              {label}
            </span>
          ))}
        </div>
        <nav className={styles.roomLabels} aria-label={content.ui.planNavigation}>
          {rooms.map(({ id }) => (
            <a key={id} href={`#${roomAnchor(id)}`} style={markAt(labelSpots[id])}>
              {roomNames[id]}
            </a>
          ))}
        </nav>
        <div className={styles.note} data-text>
          <p className={styles.intro}>{content.intro}</p>
          <p className={styles.description}>{content.description}</p>
          <p className={styles.location}>{content.location}</p>
        </div>
      </div>
    </section>
  );
}

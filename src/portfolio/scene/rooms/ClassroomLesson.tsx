"use client";

import { useRef } from "react";
import type { Group } from "three";
import { BLACKBOARD_AT, PENDING_DESKS } from "../../house/furniture";
import { box, type Part } from "../../house/parts";
import { palette } from "../../palette";
import { InkModel } from "../InkModel";
import { reveal, useRoomFrame } from "../SceneContext";
import { easeInOut, easeOutBack, progressBetween } from "../timing";

const CHALK = "#F7F4E8";
const BOARD_FACE_Z = BLACKBOARD_AT[2] + 0.05;

type Stroke = { x: number; y: number; width: number; height: number; startsAt: number };

/** Trazos de tiza: un organigrama con dirección, docentes y familias. */
const strokes: Stroke[] = [
  { x: -0.32, y: 1.34, width: 0.64, height: 0.2, startsAt: 0.2 },
  { x: -0.015, y: 1.16, width: 0.03, height: 0.18, startsAt: 0.8 },
  { x: -0.86, y: 1.14, width: 1.72, height: 0.03, startsAt: 1.1 },
  { x: -1.16, y: 0.78, width: 0.6, height: 0.2, startsAt: 1.7 },
  { x: -0.3, y: 0.78, width: 0.6, height: 0.2, startsAt: 2.1 },
  { x: 0.56, y: 0.78, width: 0.6, height: 0.2, startsAt: 2.5 },
];
const STROKE_SECONDS = 0.45;

/** El origen queda en el borde izquierdo para que el trazo crezca como al escribir. */
const strokeParts: Part[][] = strokes.map(({ width, height }) => [
  box([width / 2, 0, 0], [width, height, 0.02], CHALK, { outlined: false }),
]);

const newDesk: Part[] = [
  box([0, 0.45, 0], [0.78, 0.07, 0.46], palette.butter),
  ...[-0.31, 0.31].flatMap((x) => [-0.15, 0.15].map((z) => box([x, 0, z], [0.07, 0.45, 0.07], palette.ink))),
];

const CYCLE_SECONDS = 7;

export function ClassroomLesson() {
  const chalk = useRef<(Group | null)[]>([]);
  const desk = useRef<Group>(null);

  useRoomFrame("academico", (time) => {
    const moment = time % CYCLE_SECONDS;
    const erasing = easeInOut(progressBetween(moment, 6.1, 6.7));
    chalk.current.forEach((group, index) => {
      const { startsAt } = strokes[index];
      const written = easeInOut(progressBetween(moment, startsAt, startsAt + STROKE_SECONDS));
      reveal(group, written * (1 - erasing), "x");
    });
    const assembled = easeOutBack(progressBetween(moment, 3.1, 4));
    reveal(desk.current, assembled * (1 - erasing), "y");
  });

  const [deskX, deskZ] = PENDING_DESKS[0];
  return (
    <>
      {strokes.map(({ x, y, startsAt }, index) => (
        <InkModel
          key={startsAt}
          ref={(group) => {
            chalk.current[index] = group;
          }}
          parts={strokeParts[index]}
          position={[BLACKBOARD_AT[0] + x, y, BOARD_FACE_Z]}
          visible={false}
        />
      ))}
      <InkModel ref={desk} parts={newDesk} position={[deskX, 0, deskZ]} visible={false} />
    </>
  );
}

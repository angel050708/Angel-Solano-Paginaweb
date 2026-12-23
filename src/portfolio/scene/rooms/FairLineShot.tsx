"use client";

import { useRef } from "react";
import type { Group } from "three";
import { RIM_AT } from "../../house/furniture";
import { barPosition, BASKETBALL, probabilityBar, PROBABILITY_BARS } from "../../house/movables";
import { InkModel } from "../InkModel";
import { Airborne, reveal, useRoomFrame } from "../SceneContext";
import { clamp01, easeInOut, easeOutBack, progressBetween } from "../timing";

const CYCLE_SECONDS = 5;
const SHOT_AT = 0.45;
const SCORES_AT = 1.5;
const LANDS_AT = 1.85;
const RESTS_AT = 2.9;
const RETURNS_AT = 4.1;

const START = { x: 11, y: 0.55, z: 6.9 };
const ARC_HEIGHT = 1.05;
const BOUNCE_HEIGHT = 0.55;
const [RIM_X, RIM_Y, RIM_Z] = RIM_AT;

const bars = PROBABILITY_BARS.map(probabilityBar);

function placeBall(ball: Group, moment: number) {
  const flight = progressBetween(moment, SHOT_AT, SCORES_AT);
  const drop = progressBetween(moment, SCORES_AT, LANDS_AT);
  const bounce = progressBetween(moment, LANDS_AT, RESTS_AT);
  const arc = Math.sin(flight * Math.PI) * ARC_HEIGHT;
  const hop = Math.abs(Math.sin(bounce * Math.PI * 2)) * BOUNCE_HEIGHT * (1 - bounce);
  ball.position.set(
    START.x + (RIM_X - START.x) * flight,
    (START.y + (RIM_Y - START.y) * flight + arc) * (1 - drop * drop) + hop,
    START.z + (RIM_Z - START.z) * flight + bounce * 0.7,
  );
}

/** Cada canasta es un dato nuevo: la distribución se recalcula y cambia cuánto queda después de la línea. */
export function FairLineShot() {
  const ball = useRef<Group>(null);
  const columns = useRef<(Group | null)[]>([]);

  useRoomFrame("linea", (time) => {
    const moment = time % CYCLE_SECONDS;
    if (ball.current) {
      placeBall(ball.current, moment);
      const leaving = progressBetween(moment, RESTS_AT, RESTS_AT + 0.3);
      reveal(ball.current, easeOutBack(clamp01(moment / 0.35)) * (1 - leaving));
    }
    columns.current.forEach((column, index) => {
      const { before, after } = PROBABILITY_BARS[index];
      const wave = index * 0.05;
      const updated =
        easeOutBack(progressBetween(moment, SCORES_AT + wave, SCORES_AT + wave + 0.6)) *
        (1 - easeInOut(progressBetween(moment, RETURNS_AT, RETURNS_AT + 0.6)));
      reveal(column, 1 + (after / before - 1) * updated, "y");
    });
  });

  return (
    <>
      <Airborne>
        <InkModel ref={ball} parts={BASKETBALL} visible={false} />
      </Airborne>
      {bars.map((parts, index) => (
        <InkModel
          key={index}
          ref={(group) => {
            columns.current[index] = group;
          }}
          parts={parts}
          position={barPosition(index)}
        />
      ))}
    </>
  );
}

"use client";

import { useRef } from "react";
import type { Group } from "three";
import { BALLOT_BOX_AT, BALLOT_BOX_TOP } from "../../house/furniture";
import { box, type Part } from "../../house/parts";
import { palette } from "../../palette";
import { InkModel } from "../InkModel";
import { Airborne, reveal, useRoomFrame } from "../SceneContext";
import { clamp01, easeOutBack } from "../timing";

const PAPER_HEIGHT = 0.5;

const ballot: Part[] = [
  box([0, 0, 0], [0.42, PAPER_HEIGHT, 0.03], "#FFFFFF"),
  box([-0.1, 0.32, 0.02], [0.1, 0.1, 0.012], palette.orange, { outlined: false }),
  box([0.08, 0.35, 0.02], [0.16, 0.03, 0.012], palette.ink, { outlined: false }),
  box([-0.1, 0.14, 0.02], [0.1, 0.1, 0.012], palette.pool, { outlined: false }),
  box([0.08, 0.17, 0.02], [0.16, 0.03, 0.012], palette.ink, { outlined: false }),
];

const CYCLE_SECONDS = 2.9;
const START_Y = 2;
const SLOT_Y = BALLOT_BOX_TOP + 0.02;
const INSIDE_Y = BALLOT_BOX_TOP - PAPER_HEIGHT - 0.06;

/** La papeleta baja planeando, se endereza sobre la ranura y entra en la urna. */
export function FallingBallot() {
  const paper = useRef<Group>(null);

  useRoomFrame("elecciones", (time) => {
    const group = paper.current;
    if (!group) return;
    const moment = time % CYCLE_SECONDS;
    const falling = clamp01(moment / 1.35);
    const entering = clamp01((moment - 1.55) / 0.55);
    const wobble = Math.pow(1 - falling, 1.4);
    const hover = START_Y + (SLOT_Y - START_Y) * falling;
    group.position.set(
      BALLOT_BOX_AT[0] + Math.sin(moment * 4.2) * 0.28 * wobble,
      hover + (INSIDE_Y - SLOT_Y) * entering * entering,
      BALLOT_BOX_AT[2],
    );
    group.rotation.set(wobble * 0.5, Math.sin(moment * 3) * wobble * 0.7, Math.cos(moment * 4.2) * wobble * 0.35);
    reveal(group, entering === 1 ? 0 : easeOutBack(clamp01(moment * 5)));
  });

  return (
    <Airborne>
      <InkModel ref={paper} parts={ballot} visible={false} />
    </Airborne>
  );
}

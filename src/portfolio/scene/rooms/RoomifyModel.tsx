"use client";

import { useRef } from "react";
import type { Group } from "three";
import { SCALE_MODEL_AT } from "../../house/furniture";
import {
  SCALE_MODEL_BASE_HEIGHT,
  SCALE_MODEL_TURN,
  scaleModelBase,
  scaleModelWalls,
} from "../../house/movables";
import { InkModel } from "../InkModel";
import { useRoomFrame } from "../SceneContext";
import { easeInOut, easeOutBack, progressBetween } from "../timing";

/** Fracción de altura con la que la maqueta todavía parece un dibujo. */
const FLAT = 0.04;
const CYCLE_SECONDS = 5.2;

/** Lo que hace la app: un plano sobre la mesa que se convierte en maqueta. */
export function RoomifyModel() {
  const walls = useRef<Group>(null);

  useRoomFrame("roomify", (time) => {
    const moment = time % CYCLE_SECONDS;
    const rising = easeOutBack(progressBetween(moment, 0.3, 1.5));
    const folding = easeInOut(progressBetween(moment, 4.1, 5));
    walls.current?.scale.setY(Math.max(FLAT, rising * (1 - folding)));
  });

  return (
    <InkModel parts={scaleModelBase} position={[...SCALE_MODEL_AT]} rotation-y={(SCALE_MODEL_TURN * Math.PI) / 180}>
      <InkModel ref={walls} parts={scaleModelWalls} position-y={SCALE_MODEL_BASE_HEIGHT} />
    </InkModel>
  );
}

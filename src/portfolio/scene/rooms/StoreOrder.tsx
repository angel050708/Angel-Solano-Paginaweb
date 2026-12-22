"use client";

import { useMemo, useRef } from "react";
import type { Group } from "three";
import { LAPTOP_AT, LAPTOP_TURN, SHOPPING_BAG_AT, SHOPPING_BAG_HEIGHT, tee } from "../../house/furniture";
import { box, type Part } from "../../house/parts";
import { palette } from "../../palette";
import { InkModel, ModelMesh } from "../InkModel";
import { Airborne, reveal, useRoomFrame } from "../SceneContext";
import { buildBubble, buildCheck } from "../stickers";
import { clamp01, easeInOut, easeOutBack, progressBetween } from "../timing";

const CYCLE_SECONDS = 5.2;
const PICKED_AT = 0.3;
const IN_BAG_AT = 1.9;
const CONFIRMED_AT = 2.1;
const FADE_AT = 4.6;

const [BAG_X, BAG_Y, BAG_Z] = SHOPPING_BAG_AT;
const BAG_TOP = BAG_Y + SHOPPING_BAG_HEIGHT;
/** Hueco del perchero del que sale la camiseta. */
const RACK = { x: 11.1, y: 0.95, z: 0.95 };
const FLIGHT_HEIGHT = 0.75;

const flyingTee: Part[] = tee(palette.butter, 0.72);

const BUBBLE = { width: 0.72, height: 0.5, color: palette.plaster, tailSide: -1 } as const;
/** Centro del globo, medido desde la punta de su cola. */
const CHECK_AT = [0.14, 0.43, 0.06] as const;

/** Barras de ventas en la pantalla del panel. */
const bars = [0.1, 0.16, 0.24].map((height, index) => ({
  x: -0.16 + index * 0.16,
  parts: [box([0, 0, 0], [0.1, height, 0.015], palette.orange, { outlined: false, glows: true })],
}));

/** Un pedido completo: la camiseta va a la bolsa, se confirma y el panel lo registra. */
export function StoreOrder() {
  const shirt = useRef<Group>(null);
  const bubble = useRef<Group>(null);
  const chart = useRef<(Group | null)[]>([]);
  const bubbleModel = useMemo(() => buildBubble(BUBBLE), []);
  const checkModel = useMemo(() => buildCheck(0.3, palette.pool), []);

  useRoomFrame("tienda", (time, { director }) => {
    const moment = time % CYCLE_SECONDS;
    const facingCamera = (director.view.azimuth * Math.PI) / 180;
    const leaving = progressBetween(moment, FADE_AT, FADE_AT + 0.35);

    const flight = easeInOut(progressBetween(moment, PICKED_AT, IN_BAG_AT));
    const picked = easeOutBack(clamp01(moment / PICKED_AT));
    if (shirt.current) {
      shirt.current.position.set(
        RACK.x + (BAG_X - RACK.x) * flight,
        RACK.y + (BAG_Y - RACK.y) * flight + Math.sin(flight * Math.PI) * FLIGHT_HEIGHT,
        RACK.z + (BAG_Z - RACK.z) * flight,
      );
      shirt.current.rotation.y = facingCamera;
      reveal(shirt.current, flight === 1 ? 0 : picked * (1 - 0.5 * flight));
    }

    if (bubble.current) {
      bubble.current.rotation.y = facingCamera;
      bubble.current.position.y = BAG_TOP + 0.12 + Math.sin(time * 1.6) * 0.02;
      reveal(bubble.current, easeOutBack(progressBetween(moment, CONFIRMED_AT, CONFIRMED_AT + 0.45)) * (1 - leaving));
    }

    chart.current.forEach((bar, index) => {
      const start = CONFIRMED_AT + 0.3 + index * 0.18;
      reveal(bar, easeOutBack(progressBetween(moment, start, start + 0.4)) * (1 - leaving), "y");
    });
  });

  return (
    <Airborne>
      <InkModel ref={shirt} parts={flyingTee} visible={false} />
      <group ref={bubble} position={[BAG_X, BAG_TOP, BAG_Z]} visible={false}>
        <ModelMesh model={bubbleModel} />
        <group position={CHECK_AT}>
          <ModelMesh model={checkModel} />
        </group>
      </group>
      <group position={LAPTOP_AT} rotation-y={(LAPTOP_TURN * Math.PI) / 180}>
        {bars.map(({ x, parts }, index) => (
          <InkModel
            key={x}
            ref={(group) => {
              chart.current[index] = group;
            }}
            parts={parts}
            position={[x, 0.09, -0.13]}
            visible={false}
          />
        ))}
      </group>
    </Airborne>
  );
}

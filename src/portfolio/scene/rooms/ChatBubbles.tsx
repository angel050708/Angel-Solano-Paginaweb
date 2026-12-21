"use client";

import { useMemo, useRef } from "react";
import type { Group } from "three";
import { CHAT_LEFT, CHAT_RIGHT } from "../../house/furniture";
import { ball, box, type Part } from "../../house/parts";
import type { Point } from "../../house/plan";
import { palette } from "../../palette";
import { InkModel, ModelMesh } from "../InkModel";
import { Airborne, reveal, useRoomFrame } from "../SceneContext";
import { buildBubble } from "../stickers";
import { clamp01, easeOutBack } from "../timing";

type Message = {
  speaker: Point;
  y: number;
  width: number;
  height: number;
  color: string;
  tailSide: -1 | 1;
  appearsAt: number;
  content: Part[];
};

const IN_FRONT = 0.05;

/** Renglones de texto fingido: el mensaje se entiende sin inventar una conversación. */
function textBars(left: number, bottom: number, widths: number[]): Part[] {
  return widths.map((width, row) =>
    box([left + width / 2, bottom + (widths.length - 1 - row) * 0.15, IN_FRONT], [width, 0.06, 0.02], palette.ink, {
      outlined: false,
    }),
  );
}

const typingDots: Part[] = [0, 1, 2].map((index) =>
  ball([-0.42 + index * 0.2, 0.3, IN_FRONT], [0.11, 0.11, 0.06], palette.ink, { outlined: false }),
);

const messages: Message[] = [
  {
    speaker: CHAT_LEFT,
    y: 1.12,
    width: 1.35,
    height: 0.52,
    color: palette.plaster,
    tailSide: -1,
    appearsAt: 0.2,
    content: textBars(-0.04, 0.32, [0.95, 0.6]),
  },
  {
    speaker: CHAT_RIGHT,
    y: 1.12,
    width: 0.88,
    height: 0.36,
    color: palette.butter,
    tailSide: 1,
    appearsAt: 1.3,
    content: typingDots,
  },
  {
    speaker: CHAT_LEFT,
    y: 1.88,
    width: 0.9,
    height: 0.36,
    color: palette.orange,
    tailSide: -1,
    appearsAt: 2.5,
    content: textBars(-0.04, 0.33, [0.52]),
  },
];

const CYCLE_SECONDS = 6.4;
const FADE_AT = 5.7;

export function ChatBubbles() {
  const bubbles = useRef<(Group | null)[]>([]);
  const models = useMemo(() => messages.map(buildBubble), []);

  useRoomFrame("mensajes", (time, { director }) => {
    const moment = time % CYCLE_SECONDS;
    const leaving = clamp01((moment - FADE_AT) / 0.35);
    bubbles.current.forEach((group, index) => {
      if (!group) return;
      const { appearsAt, y } = messages[index];
      const arriving = easeOutBack(clamp01((moment - appearsAt) / 0.45));
      reveal(group, arriving * (1 - leaving));
      group.position.y = y + Math.sin(time * 1.6 + index * 2) * 0.03;
      group.rotation.y = (director.view.azimuth * Math.PI) / 180;
    });
  });

  return (
    <Airborne>
      {messages.map(({ speaker: [x, z], y, content }, index) => (
        <InkModel
          key={y + x}
          ref={(group) => {
            bubbles.current[index] = group;
          }}
          parts={content}
          position={[x, y, z]}
          visible={false}
        >
          <ModelMesh model={models[index]} />
        </InkModel>
      ))}
    </Airborne>
  );
}

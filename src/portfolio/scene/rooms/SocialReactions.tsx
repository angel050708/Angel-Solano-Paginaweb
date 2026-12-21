"use client";

import { useMemo, useRef } from "react";
import type { Group } from "three";
import { PHOTO_FRONT_Z, PHOTO_WALL_AT, photos } from "../../house/furniture";
import { box, cylinder, type Part } from "../../house/parts";
import { palette } from "../../palette";
import { InkModel, ModelMesh } from "../InkModel";
import { Airborne, reveal, useRoomFrame } from "../SceneContext";
import { buildHeart } from "../stickers";
import { clamp01, easeInCubic, easeOutBack, easeOutCubic } from "../timing";

const HEART_SIZE = 0.34;
const HEART_SECONDS = 3.4;
const HEART_RISE = 1.15;
/** Fotos (por índice) de las que salen los corazones. */
const LIKED_PHOTOS = [4, 2, 5, 3, 6];

const BADGE_SECONDS = 4.6;
const NOTIFIED_PHOTOS = [0, 3, 7];

/** Aviso redondo con un signo de exclamación; se modela acostado y se pone de frente. */
const badge: Part[] = [
  cylinder([0, 0, 0], [0.34, 0.08, 0.34], palette.orangeDeep),
  box([0, 0.08, -0.04], [0.05, 0.02, 0.13], palette.plaster, { outlined: false }),
  box([0, 0.08, 0.09], [0.05, 0.02, 0.05], palette.plaster, { outlined: false }),
];

export function SocialReactions() {
  const heart = useMemo(() => buildHeart(HEART_SIZE), []);
  const hearts = useRef<(Group | null)[]>([]);
  const badges = useRef<(Group | null)[]>([]);

  useRoomFrame("social", (time) => {
    hearts.current.forEach((group, index) => {
      if (!group) return;
      const t = ((time + (index * HEART_SECONDS) / LIKED_PHOTOS.length) % HEART_SECONDS) / HEART_SECONDS;
      const photo = photos[LIKED_PHOTOS[index]];
      const sway = Math.sin(t * 7 + index) * 0.08;
      group.position.set(
        PHOTO_WALL_AT[0] + photo.x + sway,
        photo.y + photo.height * 0.5 + easeOutCubic(t) * HEART_RISE,
        PHOTO_FRONT_Z + 0.2 + t * 0.25,
      );
      reveal(group, easeOutBack(clamp01(t * 6)) * (1 - easeInCubic(clamp01(t * 4 - 3))));
    });
    badges.current.forEach((group, index) => {
      const t = (time + (index * BADGE_SECONDS) / NOTIFIED_PHOTOS.length) % BADGE_SECONDS;
      reveal(group, easeOutBack(clamp01(t * 3)) * (1 - clamp01((t - 3.9) * 4)));
    });
  });

  return (
    <Airborne>
      {LIKED_PHOTOS.map((photo, index) => (
        <group
          key={photo}
          ref={(group) => {
            hearts.current[index] = group;
          }}
          visible={false}
        >
          <ModelMesh model={heart} />
        </group>
      ))}
      {NOTIFIED_PHOTOS.map((photoIndex, index) => {
        const { x, y, width, height } = photos[photoIndex];
        return (
          <InkModel
            key={photoIndex}
            ref={(group) => {
              badges.current[index] = group;
            }}
            parts={badge}
            position={[PHOTO_WALL_AT[0] + x + width / 2, y + height, PHOTO_FRONT_Z + 0.06]}
            rotation-x={Math.PI / 2}
            visible={false}
          />
        );
      })}
    </Airborne>
  );
}

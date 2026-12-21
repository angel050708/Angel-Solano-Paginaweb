"use client";

import { useLayoutEffect, useRef } from "react";
import type { Group } from "three";
import { MAP_TOP, ROUTE } from "../../house/furniture";
import { car, CAR_COLORS } from "../../house/movables";
import { ball, cone, type Part } from "../../house/parts";
import type { Point } from "../../house/plan";
import { palette } from "../../palette";
import { InkModel } from "../InkModel";
import { useRoomFrame } from "../SceneContext";

const CAR_SPEED = 0.85;
/** Con dos puntos separados de la ruta el auto recorta la esquina en vez de girar en seco. */
const AXLE_REACH = 0.24;

const cars = CAR_COLORS.map(car);

/** Marcador de mapa: sigue al primer auto, como en la app. */
const pinHead: Part[] = [
  ball([0, 0.26, 0], [0.32, 0.32, 0.32], palette.orange, { outlined: false }),
  ball([0, 0.35, 0.1], [0.12, 0.12, 0.12], palette.plaster, { outlined: false }),
];
const pinTip: Part[] = [cone([0, 0, 0], [0.24, 0.3, 0.24], palette.orange)];

const legs = ROUTE.map((from, index) => {
  const to = ROUTE[(index + 1) % ROUTE.length];
  return { from, to, length: Math.hypot(to[0] - from[0], to[1] - from[1]) };
});
const ROUTE_LENGTH = legs.reduce((total, { length }) => total + length, 0);

function pointOnRoute(distance: number): Point {
  let remaining = ((distance % ROUTE_LENGTH) + ROUTE_LENGTH) % ROUTE_LENGTH;
  for (const { from, to, length } of legs) {
    if (remaining <= length) {
      const t = remaining / length;
      return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
    }
    remaining -= length;
  }
  return ROUTE[0];
}

function drive(car: Group, distance: number) {
  const front = pointOnRoute(distance + AXLE_REACH);
  const rear = pointOnRoute(distance - AXLE_REACH);
  car.position.set((front[0] + rear[0]) / 2, MAP_TOP + 0.012, (front[1] + rear[1]) / 2);
  car.rotation.y = -Math.atan2(front[1] - rear[1], front[0] - rear[0]);
}

export function FleetCars() {
  const fleet = useRef<(Group | null)[]>([]);
  const pin = useRef<Group>(null);

  const placeFleet = (time: number) => {
    fleet.current.forEach((group, index) => {
      if (group) drive(group, time * CAR_SPEED + 1.2 + (index * ROUTE_LENGTH) / CAR_COLORS.length);
    });
    const leader = fleet.current[0];
    if (leader) pin.current?.position.set(leader.position.x, 0.62 + Math.sin(time * 3) * 0.05, leader.position.z);
  };

  useLayoutEffect(() => placeFleet(0));
  useRoomFrame("flota", placeFleet);

  return (
    <>
      {cars.map((parts, index) => (
        <InkModel
          key={CAR_COLORS[index]}
          ref={(group) => {
            fleet.current[index] = group;
          }}
          parts={parts}
        />
      ))}
      <InkModel ref={pin} parts={pinHead}>
        <InkModel parts={pinTip} rotation-x={Math.PI} position-y={0.3} />
      </InkModel>
    </>
  );
}

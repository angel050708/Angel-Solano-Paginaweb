"use client";

import { useFrame } from "@react-three/fiber";
import { createContext, useContext, useRef, type ReactNode } from "react";
import type { Group } from "three";
import type { RoomId } from "../house/plan";
import type { Journey } from "../journey/journey";
import type { Director } from "./director";
import type { InkWorld } from "./inkWorld";
import { HIDDEN_SCALE } from "./timing";

export type SceneKit = { journey: Journey; world: InkWorld; director: Director };

export const SceneContext = createContext<SceneKit | null>(null);

export function useSceneKit(): SceneKit {
  const kit = useContext(SceneContext);
  if (!kit) throw new Error("useSceneKit necesita un SceneContext.Provider");
  return kit;
}

type RoomFrame = (roomTime: number, kit: SceneKit) => void;

/**
 * Ejecuta la microanimación de un cuarto mientras es el activo, y las de todos en la vista
 * nocturna de la casa. El reloj se detiene al salir para no saltar al volver.
 */
export function useRoomFrame(room: RoomId, animate: RoomFrame) {
  const kit = useSceneKit();
  const clock = useRef(0);
  useFrame((_, delta) => {
    const { active } = kit.journey;
    if (active !== room && active !== "noche") return;
    clock.current += Math.min(delta, 0.05);
    animate(clock.current, kit);
  });
}

const FLAT_ENOUGH = 0.55;

/** Lo que flota (corazones, globos, papeleta) no pertenece al plano y se oculta cuando la casa es dibujo. */
export function Airborne({ children }: { children: ReactNode }) {
  const { director } = useSceneKit();
  const group = useRef<Group>(null);
  useFrame(() => {
    if (group.current) group.current.visible = director.flatness < FLAT_ENOUGH;
  });
  return <group ref={group}>{children}</group>;
}

type ScaleAxis = "x" | "y" | "all";

/** Escala una pieza y la saca del dibujo cuando no se ve, para que no queden sus aristas. */
export function reveal(group: Group | null | undefined, amount: number, axis: ScaleAxis = "all") {
  if (!group) return;
  group.visible = amount > HIDDEN_SCALE;
  const scale = Math.max(HIDDEN_SCALE, amount);
  if (axis === "all") group.scale.setScalar(scale);
  else group.scale[axis] = scale;
}

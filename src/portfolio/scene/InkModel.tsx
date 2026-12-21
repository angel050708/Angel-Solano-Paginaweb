"use client";

import type { ThreeElements } from "@react-three/fiber";
import { useMemo, type Ref } from "react";
import type { Group } from "three";
import type { Part } from "../house/parts";
import { buildLineGeometry, buildModel, type Model } from "./modelBuilder";
import { useSceneKit } from "./SceneContext";

const LAST_IN_DRAWING = 0.8;

type ModelMeshProps = { model: Model };

/** Malla más contorno, con los materiales compartidos de la maqueta. */
export function ModelMesh({ model }: ModelMeshProps) {
  const { world } = useSceneKit();
  const lineGeometry = useMemo(() => buildLineGeometry(model.lines), [model]);
  return (
    <>
      <mesh
        geometry={model.surface}
        material={world.surface}
        customDepthMaterial={world.depth}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
      <mesh geometry={lineGeometry} material={world.line} frustumCulled={false} />
    </>
  );
}

type InkModelProps = Omit<ThreeElements["group"], "ref"> & { parts: Part[]; ref?: Ref<Group> };

/** Pieza móvil de la maqueta, definida con las mismas primitivas que los muebles. */
export function InkModel({ parts, children, ...group }: InkModelProps) {
  const model = useMemo(() => buildModel(parts, () => ({ turn: LAST_IN_DRAWING })), [parts]);
  return (
    <group {...group}>
      <ModelMesh model={model} />
      {children}
    </group>
  );
}

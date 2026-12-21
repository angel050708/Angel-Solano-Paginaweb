"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { PCFShadowMap, type AmbientLight, type DirectionalLight, type Group, type OrthographicCamera } from "three";
import { orientationOf, sheets, type Orientation } from "../house/layout";
import type { Journey } from "../journey/journey";
import { Director } from "./director";
import {
  buildHouse,
  buildHouseDimensions,
  buildName,
  buildNameDimension,
  buildWindowGlass,
  buildWindowSpill,
  GROUND_Y,
} from "./houseModel";
import { ModelMesh } from "./InkModel";
import { createInkWorld, disposeInkWorld } from "./inkWorld";
import { buildLineGeometry } from "./modelBuilder";
import { OverlayProjector } from "./overlay";
import type { OverlayElements } from "./overlayElements";
import { ChatBubbles } from "./rooms/ChatBubbles";
import { ClassroomLesson } from "./rooms/ClassroomLesson";
import { FallingBallot } from "./rooms/FallingBallot";
import { FleetCars } from "./rooms/FleetCars";
import { RoomifyModel } from "./rooms/RoomifyModel";
import { SocialReactions } from "./rooms/SocialReactions";
import { WallSaber } from "./rooms/WallSaber";
import { SceneContext, useSceneKit, type SceneKit } from "./SceneContext";

const MAX_PIXEL_RATIO = 1.75;
const MAX_FRAME_SECONDS = 0.05;
const SHADOW_MAP_SIZE = 2048;
const SUN_POSITION = [-6, 15, 15] as const;
const SUN_TARGET = [6, 0, 6] as const;

type SceneCanvasProps = {
  journey: Journey;
  overlay: OverlayElements;
  onReady: () => void;
  onFailure: () => void;
};

export default function SceneCanvas({ journey, overlay, onReady, onFailure }: SceneCanvasProps) {
  const visible = usePageVisible();
  return (
    <Canvas
      orthographic
      dpr={[1, MAX_PIXEL_RATIO]}
      frameloop={visible ? "always" : "never"}
      shadows={{ type: PCFShadowMap }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      flat
      camera={{ near: 1, far: 130 }}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false;
        gl.domElement.addEventListener("webglcontextlost", onFailure, { once: true });
      }}
    >
      <HouseScene journey={journey} overlay={overlay} onReady={onReady} />
    </Canvas>
  );
}

function subscribeToVisibility(notify: () => void) {
  document.addEventListener("visibilitychange", notify);
  return () => document.removeEventListener("visibilitychange", notify);
}

function usePageVisible() {
  return useSyncExternalStore(
    subscribeToVisibility,
    () => !document.hidden,
    () => true,
  );
}

function createKit(journey: Journey): SceneKit {
  const world = createInkWorld();
  return { journey, world, director: new Director(journey, world) };
}

function HouseScene({ journey, overlay, onReady }: Omit<SceneCanvasProps, "onFailure">) {
  const [kit] = useState(() => createKit(journey));
  useEffect(() => () => disposeInkWorld(kit.world), [kit]);

  return (
    <SceneContext.Provider value={kit}>
      <Conductor overlay={overlay} onReady={onReady} />
      <House />
      <Lettering />
      <RoomifyModel />
      <SocialReactions />
      <ChatBubbles />
      <FallingBallot />
      <FleetCars />
      <ClassroomLesson />
      <WallSaber />
    </SceneContext.Provider>
  );
}

/** Único bucle que mueve cámara, luces y uniformes. */
function Conductor({ overlay, onReady }: Pick<SceneCanvasProps, "overlay" | "onReady">) {
  const { director, world, journey } = useSceneKit();
  const sun = useRef<DirectionalLight>(null);
  const ambient = useRef<AmbientLight>(null);
  const announced = useRef(false);
  const [projector] = useState(() => new OverlayProjector(overlay, journey, director));

  useFrame(({ gl, camera, size }, delta) => {
    if (!sun.current || !ambient.current) return;
    director.fitTo(size.width, size.height, gl.getPixelRatio());
    director.update(Math.min(delta, MAX_FRAME_SECONDS), camera as OrthographicCamera, {
      sun: sun.current,
      ambient: ambient.current,
    });
    gl.shadowMap.needsUpdate = director.castsShadows;
    projector.update(camera as OrthographicCamera, delta);

    if (!announced.current) {
      announced.current = true;
      onReady();
    }
  }, -1);

  return (
    <>
      <primitive object={world.uniforms.uSky.value} attach="background" />
      <ambientLight ref={ambient} />
      <directionalLight
        ref={sun}
        position={[...SUN_POSITION]}
        castShadow
        shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
        shadow-radius={3}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      >
        <orthographicCamera attach="shadow-camera" args={[-17, 15, 12, -12, 1, 45]} />
      </directionalLight>
      <SunTarget sun={sun} />
    </>
  );
}

function SunTarget({ sun }: { sun: React.RefObject<DirectionalLight | null> }) {
  const scene = useThree((state) => state.scene);
  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.target.position.set(...SUN_TARGET);
    scene.add(light.target);
    return () => {
      scene.remove(light.target);
    };
  }, [scene, sun]);
  return null;
}

const GROUND_SIZE = 90;

function House() {
  const { world } = useSceneKit();
  const model = useMemo(() => buildHouse(), []);
  const glass = useMemo(() => buildWindowGlass(), []);
  const spill = useMemo(() => buildWindowSpill(), []);
  const dimensionGeometry = useMemo(() => buildLineGeometry(buildHouseDimensions()), []);
  return (
    <>
      <ModelMesh model={model} />
      <mesh geometry={dimensionGeometry} material={world.line} frustumCulled={false} />
      <mesh geometry={glass} material={world.glass} frustumCulled={false} renderOrder={1} />
      <mesh geometry={spill} material={world.spill} frustumCulled={false} renderOrder={1} />
      <mesh rotation-x={-Math.PI / 2} position={[6, GROUND_Y, 6]} material={world.groundShadow} receiveShadow>
        <planeGeometry args={[GROUND_SIZE, GROUND_SIZE]} />
      </mesh>
    </>
  );
}

/** Nombre y su cota: cambian con la orientación porque en vertical el nombre va en dos líneas. */
function Lettering() {
  const { director, world } = useSceneKit();
  const group = useRef<Group>(null);
  const orientation: Orientation = useThree(({ size }) => orientationOf(size.width, size.height));
  const name = useMemo(() => buildName(sheets[orientation]), [orientation]);
  const dimensionGeometry = useMemo(() => buildLineGeometry(buildNameDimension(sheets[orientation])), [orientation]);
  useFrame(() => {
    if (group.current) group.current.visible = director.nameIsVisible;
  });
  return (
    <group ref={group}>
      <mesh
        geometry={name}
        material={world.surface}
        customDepthMaterial={world.depth}
        castShadow
        receiveShadow
        frustumCulled={false}
      />
      <mesh geometry={dimensionGeometry} material={world.line} frustumCulled={false} />
    </group>
  );
}

"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { AdditiveBlending, Color, ShaderMaterial } from "three";
import { SABER_HEIGHT, SABER_WALL_AT } from "../../house/furniture";
import { box, type Part } from "../../house/parts";
import { palette } from "../../palette";
import { InkModel } from "../InkModel";
import { useSceneKit } from "../SceneContext";

const HILT_LENGTH = 0.52;
const HILT_X = -1.22;
const BLADE_LENGTH = 1.95;
const PANEL_FRONT = SABER_WALL_AT[2] + 0.07;

/** Empuñadura propia: tubo claro, dos anillos y un botón. Va en horizontal sobre dos soportes. */
const hilt: Part[] = [
  box([HILT_X + HILT_LENGTH / 2, 0, 0], [HILT_LENGTH, 0.12, 0.12], "#DCE3EE"),
  box([HILT_X + 0.1, -0.01, 0], [0.06, 0.14, 0.14], palette.ink, { outlined: false }),
  box([HILT_X + 0.2, -0.01, 0], [0.04, 0.14, 0.14], palette.ink, { outlined: false }),
  box([HILT_X + HILT_LENGTH - 0.05, -0.02, 0], [0.08, 0.16, 0.16], palette.orange),
  box([HILT_X + 0.34, 0.12, 0], [0.07, 0.03, 0.05], palette.orange, { outlined: false }),
];
const supports: Part[] = [HILT_X + 0.15, 1.25].map((x) => box([x, -0.09, -0.02], [0.05, 0.08, 0.14], palette.butter));

const GLOW_PLANE = { width: 5.4, height: 3.2 };

class BladeMaterial extends ShaderMaterial {
  constructor() {
    super({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uIgnition: { value: 0 },
        uTime: { value: 0 },
        uColor: { value: new Color(palette.saber) },
        uSize: { value: [GLOW_PLANE.width, GLOW_PLANE.height] },
        uBlade: { value: [HILT_X + HILT_LENGTH, BLADE_LENGTH] },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIgnition, uTime;
        uniform vec3 uColor;
        uniform vec2 uSize, uBlade;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * uSize;
          float tip = uBlade.x + uBlade.y * uIgnition;
          vec2 nearest = vec2(clamp(p.x, uBlade.x, tip), 0.0);
          float d = distance(p, nearest);
          float flicker = 1.0 + 0.04 * sin(uTime * 31.0) + 0.03 * sin(uTime * 17.0);
          float core = smoothstep(0.062, 0.038, d);
          float sheath = smoothstep(0.1, 0.04, d);
          float halo = 0.5 * exp(-d * 5.5) + 0.2 * exp(-d * 1.9);
          vec2 border = smoothstep(vec2(0.5), vec2(0.32), abs(vUv - 0.5));
          vec3 light = vec3(core) + uColor * (sheath * 0.8 + halo * flicker * border.x * border.y);
          gl_FragColor = vec4(light * smoothstep(0.0, 0.08, uIgnition), 1.0);
        }
      `,
    });
  }

  burn(ignition: number, delta: number) {
    this.uniforms.uIgnition.value = ignition;
    this.uniforms.uTime.value += delta;
  }
}

/** Sable colgado en el estudio: se enciende al final y tiñe la luz del cuarto. */
export function WallSaber() {
  const { director, world } = useSceneKit();
  const blade = useMemo(() => new BladeMaterial(), []);
  useEffect(() => () => blade.dispose(), [blade]);

  useFrame((_, delta) => {
    blade.burn(director.saber * world.uniforms.uWash.value, delta);
  });

  return (
    <group position={[SABER_WALL_AT[0], SABER_HEIGHT, PANEL_FRONT + 0.1]}>
      <InkModel parts={hilt} />
      <InkModel parts={supports} />
      <mesh material={blade} position={[0, 0.06, 0.07]} renderOrder={2}>
        <planeGeometry args={[GLOW_PLANE.width, GLOW_PLANE.height]} />
      </mesh>
    </group>
  );
}

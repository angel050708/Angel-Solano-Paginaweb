import {
  Color,
  DoubleSide,
  AdditiveBlending,
  MeshDepthMaterial,
  MeshLambertMaterial,
  ShaderMaterial,
  ShadowMaterial,
  Vector2,
  Vector4,
  type WebGLProgramParametersWithUniforms,
} from "three";
import { palette } from "../palette";
import { ROOM_REACH, rooms } from "../house/plan";

/**
 * Materiales compartidos por toda la maqueta. Trabajan con la altura del mundo multiplicada por
 * `riseAt`: con uRise = 0 la casa es un dibujo plano y con uRise = 1 es volumen. Es la misma
 * geometría de principio a fin, por eso la transición no tiene cortes.
 */

export const SurfaceKind = { lit: 0, poche: 1, glow: 2, nameTop: 3, sticker: 4 } as const;

const ROOM_COUNT = rooms.length;

const roomDefines = `
  #define ROOM_COUNT ${ROOM_COUNT}
  #define ROOM_REACH ${ROOM_REACH.toFixed(4)}
`;

export type InkUniforms = ReturnType<typeof createUniforms>;

function createUniforms() {
  return {
    uRise: { value: 0 },
    uWash: { value: 0 },
    uDraw: { value: 0 },
    uFill: { value: 0 },
    uSky: { value: new Color(palette.paper) },
    uLine: { value: new Color(palette.ink) },
    uPoche: { value: new Color(palette.ink) },
    uName: { value: new Color(palette.ink) },
    uLamps: { value: 0 },
    uRoomRects: { value: rooms.map(({ bounds: b }) => new Vector4(b.x0, b.z0, b.x1, b.z1)) },
    uRoomGlow: { value: rooms.map(() => new Color(0, 0, 0)) },
    uRoomReveal: { value: rooms.map(() => 0) },
    uRoomFocus: { value: rooms.map(() => 0) },
    uFocus: { value: 0 },
    uViewport: { value: new Vector2(1, 1) },
    uPixelRatio: { value: 1 },
  };
}

const riseChunk = /* glsl */ `
  ${roomDefines}
  uniform float uRise;
  uniform float uFocus;
  uniform vec4 uRoomRects[ROOM_COUNT];
  uniform float uRoomFocus[ROOM_COUNT];
  // Distancia por ejes y no en diagonal: las esquinas de los muros también son del cuarto.
  float distanceToRoom(vec2 plan, vec4 rect) {
    vec2 outside = max(rect.xy - plan, plan - rect.zw);
    return max(max(outside.x, outside.y), 0.0);
  }
  // Solo el cuarto activo sigue en pie; los demás vuelven a ser plano y así nada lo tapa.
  float standingAt(vec2 plan) {
    float standing = 0.0;
    for (int i = 0; i < ROOM_COUNT; i++) {
      standing = max(standing, uRoomFocus[i] * step(distanceToRoom(plan, uRoomRects[i]), ROOM_REACH));
    }
    return mix(1.0, standing, uFocus);
  }
  // Nunca llega a cero: ese 3 % conserva qué pieza tapa a cuál cuando la vista es de planta.
  float riseAt(vec2 plan) {
    const float SPREAD = 0.45;
    float delay = clamp((plan.x + 6.0) / 24.0, 0.0, 1.0) * SPREAD;
    float t = clamp((uRise * (1.0 + SPREAD) - delay), 0.0, 1.0);
    float eased = t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    return mix(0.03, 1.0, eased * standingAt(plan));
  }
`;

const ghostChunk = /* glsl */ `
  // Lo que queda lejos del cuarto activo pierde el color y deja aire para el texto.
  float ghostAt(vec2 plan) {
    float visible = 0.0;
    for (int i = 0; i < ROOM_COUNT; i++) {
      visible = max(visible, uRoomFocus[i] * smoothstep(0.34, ROOM_REACH, distanceToRoom(plan, uRoomRects[i])));
    }
    return uFocus * (1.0 - visible);
  }
`;

const riseVertexMain = /* glsl */ `
  vec4 risenWorld = modelMatrix * vec4(transformed, 1.0);
  risenWorld.y *= riseAt(risenWorld.xz);
  vec4 mvPosition = viewMatrix * risenWorld;
  gl_Position = projectionMatrix * mvPosition;
`;

const surfaceFragment = /* glsl */ `
  vec2 probe = vPlan.xz + vFacing.xz * 0.14;
  float reveal = uWash;
  float lampReach = uLamps;
  for (int i = 0; i < ROOM_COUNT; i++) {
    vec4 rect = uRoomRects[i];
    if (probe.x < rect.x || probe.y < rect.y || probe.x > rect.z || probe.y > rect.w) continue;
    vec3 toLamp = vec3((rect.x + rect.z) * 0.5, 2.3, (rect.y + rect.w) * 0.5) - vPlan;
    float facing = 0.35 + 0.65 * max(dot(normalize(vFacing), normalize(toLamp)), 0.0);
    outgoingLight += diffuseColor.rgb * uRoomGlow[i] * facing / (0.75 + 0.14 * dot(toLamp, toLamp));
    reveal = max(reveal, uRoomReveal[i]);
    lampReach = max(lampReach, min(uRoomGlow[i].r, 1.0));
  }
  float ghost = ghostAt(vPlan.xz);
  if (vKind > 3.5) {
    outgoingLight = mix(uSky, diffuseColor.rgb, reveal);
  } else if (vKind > 2.5) {
    outgoingLight = uName;
  } else if (vKind > 1.5) {
    outgoingLight = mix(uSky, mix(outgoingLight, diffuseColor.rgb, lampReach), reveal);
  } else if (vKind > 0.5) {
    float sweep = uFill * 1.1 - (vPlan.x + vPlan.z * 0.35 + 1.0) / 22.0;
    outgoingLight = mix(uSky, uPoche, step(0.0, sweep));
  } else {
    outgoingLight = mix(uSky, outgoingLight, reveal);
  }
  outgoingLight = mix(outgoingLight, uSky, ghost);
  #include <opaque_fragment>
`;

type ShaderPatch = (shader: WebGLProgramParametersWithUniforms) => void;

function raiseVertices(shader: WebGLProgramParametersWithUniforms, uniforms: InkUniforms) {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", `#include <common>\n${riseChunk}`)
    .replace("#include <project_vertex>", riseVertexMain);
}

function surfacePatch(uniforms: InkUniforms): ShaderPatch {
  return (shader) => {
    raiseVertices(shader, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute float aKind;\nvarying float vKind;\nvarying vec3 vPlan;\nvarying vec3 vFacing;",
      )
      .replace(
        "#include <worldpos_vertex>",
        "vec4 worldPosition = risenWorld;\nvKind = aKind;\nvPlan = risenWorld.xyz;\nvFacing = mat3(modelMatrix) * objectNormal;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec3 uSky, uPoche, uName;
        uniform float uWash, uFill, uLamps;
        varying float vKind;
        varying vec3 vPlan;
        varying vec3 vFacing;
        ${riseChunk}
        ${ghostChunk}
        uniform vec3 uRoomGlow[ROOM_COUNT];
        uniform float uRoomReveal[ROOM_COUNT];`,
      )
      .replace("#include <opaque_fragment>", surfaceFragment);
  };
}

function createSurfaceMaterial(uniforms: InkUniforms, opacity = 1) {
  const material = new MeshLambertMaterial({ vertexColors: true, transparent: opacity < 1, opacity });
  material.depthWrite = opacity === 1;
  material.onBeforeCompile = surfacePatch(uniforms);
  return material;
}

function createDepthMaterial(uniforms: InkUniforms) {
  const material = new MeshDepthMaterial();
  material.onBeforeCompile = (shader) => raiseVertices(shader, uniforms);
  return material;
}

/** Cada segmento es un rectángulo instanciado con grosor constante en píxeles. */
function createLineMaterial(uniforms: InkUniforms) {
  return new ShaderMaterial({
    uniforms,
    side: DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 aStart;
      attribute vec3 aEnd;
      attribute vec4 aStyle; // turno de dibujo, intensidad, grosor, guion
      uniform float uDraw, uPixelRatio;
      uniform vec2 uViewport;
      varying float vAlong;
      varying float vDash;
      varying float vTone;
      ${riseChunk}
      ${ghostChunk}

      vec4 project(vec3 local) {
        vec4 world = modelMatrix * vec4(local, 1.0);
        world.y *= riseAt(world.xz);
        return projectionMatrix * viewMatrix * world;
      }

      void main() {
        const float STROKE_TIME = 0.16;
        float grown = clamp((uDraw * (1.0 + STROKE_TIME) - aStyle.x) / STROKE_TIME, 0.0, 1.0);
        vec3 tip = mix(aStart, aEnd, grown);
        vec4 from = project(aStart);
        vec4 to = project(tip);
        vec2 delta = (to.xy - from.xy) * uViewport * 0.5;
        float size = length(delta);
        vec2 along = size > 0.0001 ? delta / size : vec2(1.0, 0.0);
        vec2 across = vec2(-along.y, along.x);
        float halfWidth = aStyle.z * uPixelRatio * 0.5;
        vec4 clip = mix(from, to, position.x);
        vec2 offset = across * position.y * halfWidth + along * (position.x * 2.0 - 1.0) * halfWidth * 0.8;
        clip.xy += offset * 2.0 / uViewport;
        clip.z -= mix(0.00006, 0.0009, uRise);
        gl_Position = grown > 0.0 ? clip : vec4(2.0, 2.0, 2.0, 1.0);

        vAlong = length(tip - aStart) * position.x;
        vDash = aStyle.w;
        vec3 world = (modelMatrix * vec4(mix(aStart, tip, position.x), 1.0)).xyz;
        vTone = aStyle.y * (1.0 - ghostAt(world.xz) * 0.86);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSky, uLine;
      varying float vAlong;
      varying float vDash;
      varying float vTone;
      void main() {
        if (vDash > 0.0 && mod(vAlong, vDash) > vDash * 0.58) discard;
        gl_FragColor = vec4(mix(uSky, uLine, vTone), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

function createGroundShadowMaterial() {
  return new ShadowMaterial({ color: palette.ink, opacity: 0 });
}

/** Luz de las ventanas derramada sobre el suelo. */
function createSpillMaterial(uniforms: InkUniforms) {
  return new ShaderMaterial({
    uniforms: { ...uniforms, uColor: { value: new Color(palette.butter) } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uLamps, uWash;
      varying vec2 vUv;
      void main() {
        float edge = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        gl_FragColor = vec4(uColor, edge * pow(1.0 - vUv.y, 1.6) * 0.55 * uLamps * uWash);
        #include <colorspace_fragment>
      }
    `,
  });
}

export type InkWorld = ReturnType<typeof createInkWorld>;

export function createInkWorld() {
  const uniforms = createUniforms();
  return {
    uniforms,
    surface: createSurfaceMaterial(uniforms),
    glass: createSurfaceMaterial(uniforms, 0.42),
    depth: createDepthMaterial(uniforms),
    line: createLineMaterial(uniforms),
    spill: createSpillMaterial(uniforms),
    groundShadow: createGroundShadowMaterial(),
  };
}

export function disposeInkWorld({ surface, glass, depth, line, spill, groundShadow }: InkWorld) {
  [surface, glass, depth, line, spill, groundShadow].forEach((material) => material.dispose());
}

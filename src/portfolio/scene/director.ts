import { Color, OrthographicCamera, Vector3, type AmbientLight, type DirectionalLight } from "three";
import type { Journey } from "../journey/journey";
import { PLAN_ELEVATION, roomOfStop, type View } from "../journey/shots";
import { rooms } from "../house/plan";
import { palette, skyStops } from "../palette";
import type { InkWorld } from "./inkWorld";

const CAMERA_DISTANCE = 60;
const VIEW_LAMBDA = 5.5;
const PLAN_LAMBDA = 4.2;
const GLOW_LAMBDA = 7;
const FOCUS_LAMBDA = 4.5;
/** Punto del acercamiento final en que se enciende el sable. */
const SABER_CUE = 0.6;
const INTRO_SECONDS = 2.8;
const FILL_SECONDS = 1.1;
const GROUND_SHADOW = 0.2;
const PARALLAX = { azimuth: 2.6, elevation: 1.6 };

const LAMP = new Color("#FFDFA0");
const SABER_LIGHT = new Color("#CDF6F3");
const PAPER = new Color(palette.paper);
const BLUEPRINT_LINE = new Color("#C9D6FF");

type SkyColors = { at: number; sky: Color; line: Color; wallTop: Color };
const skyColors: SkyColors[] = skyStops.map(({ at, sky, line, wallTop }) => ({
  at,
  sky: new Color(sky),
  line: new Color(line),
  wallTop: new Color(wallTop),
}));

const SUN_DAY = new Color("#FFF7E6");
const SUN_DUSK = new Color("#FF9A55");
const MOON = new Color("#7F8FEA");
const AMBIENT_DAY = new Color("#F3ECFF");
const AMBIENT_NIGHT = new Color("#6675D8");

export type Lights = { sun: DirectionalLight; ambient: AmbientLight };

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const damp = (from: number, to: number, lambda: number, delta: number) =>
  to + (from - to) * Math.exp(-lambda * delta);
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

/** Persigue la vista que pide el scroll y la traduce a cámara, luz y uniformes. */
export class Director {
  readonly view: View;
  /** Encendido del sable, de 0 a 1. Lo lee el estudio. */
  saber = 0;
  private planMix = 0;
  private elapsed = 0;
  private parallax = { x: 0, y: 0 };
  private glow = rooms.map(() => 0);
  private hover = rooms.map(() => 0);
  private right = new Vector3();
  private up = new Vector3();

  constructor(
    private readonly journey: Journey,
    private readonly world: InkWorld,
  ) {
    this.view = { ...journey.target };
  }

  update(delta: number, camera: OrthographicCamera, lights: Lights) {
    this.elapsed += delta;
    this.followScroll(delta);
    this.aim(camera, delta);
    this.playIntro();
    this.paintSky(lights);
    this.lightRooms(delta);
  }

  fitTo(width: number, height: number, pixelRatio: number) {
    const { uPixelRatio, uViewport } = this.world.uniforms;
    this.journey.viewport.width = width;
    this.journey.viewport.height = height;
    uPixelRatio.value = pixelRatio;
    uViewport.value.set(width * pixelRatio, height * pixelRatio);
  }

  /** En la lámina quieta no hay sombras que recalcular. */
  get castsShadows() {
    return this.flatness < 1;
  }

  /** 1 cuando se ve como dibujo plano, 0 cuando es volumen. */
  get flatness() {
    return 1 - this.world.uniforms.uWash.value;
  }

  /** El nombre desaparece mientras se visitan los cuartos para no competir con el texto. */
  get nameIsVisible() {
    return this.view.name > 0.02;
  }

  private followScroll(delta: number) {
    const { target, planView } = this.journey;
    for (const key of Object.keys(target) as (keyof View)[]) {
      this.view[key] = damp(this.view[key], target[key], VIEW_LAMBDA, delta);
    }
    this.planMix = damp(this.planMix, planView ? 1 : 0, PLAN_LAMBDA, delta);

    const { uniforms } = this.world;
    const rise = this.view.rise * (1 - this.planMix);
    uniforms.uRise.value = rise;
    uniforms.uWash.value = smoothstep(0.04, 0.6, rise);
    this.world.groundShadow.opacity = GROUND_SHADOW * uniforms.uWash.value;
    uniforms.uFocus.value = this.view.focus;
  }

  private aim(camera: OrthographicCamera, delta: number) {
    const { pointer, viewport } = this.journey;
    this.parallax.x = damp(this.parallax.x, pointer.x, 3, delta);
    this.parallax.y = damp(this.parallax.y, pointer.y, 3, delta);

    // De frente al plano no hay paralaje: tiene que leerse como papel y calzar con el HTML.
    const volume = 1 - this.flatness;
    const elevation =
      mix(this.view.elevation, PLAN_ELEVATION, this.planMix) + this.parallax.y * PARALLAX.elevation * volume;
    const azimuth = this.view.azimuth * (1 - this.planMix) + this.parallax.x * PARALLAX.azimuth * volume;
    const zoom = Math.exp(this.view.logZoom);

    camera.rotation.set(-radians(Math.min(elevation, PLAN_ELEVATION)), radians(azimuth), 0, "YXZ");
    camera.updateMatrix();
    const matrix = camera.matrix;
    this.right.setFromMatrixColumn(matrix, 0);
    this.up.setFromMatrixColumn(matrix, 1);
    camera.position
      .setFromMatrixColumn(matrix, 2)
      .multiplyScalar(CAMERA_DISTANCE)
      .add({ x: this.view.focusX, y: 0, z: this.view.focusZ })
      .addScaledVector(this.right, -this.view.shiftX / zoom)
      .addScaledVector(this.up, this.view.shiftY / zoom);

    camera.left = -viewport.width / 2;
    camera.right = viewport.width / 2;
    camera.top = viewport.height / 2;
    camera.bottom = -viewport.height / 2;
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  private playIntro() {
    const { uDraw, uFill } = this.world.uniforms;
    // Si alguien entra ya desplazado o baja antes de tiempo, el dibujo no lo hace esperar.
    const hurry = this.view.rise > 0.02 ? 1 : 0;
    const progress = Math.max(hurry, Math.min(1, this.elapsed / INTRO_SECONDS));
    uDraw.value = 1 - Math.pow(1 - progress, 1.7);
    uFill.value = Math.max(hurry, smoothstep(0, 1, (this.elapsed - INTRO_SECONDS * 0.62) / FILL_SECONDS));
  }

  private paintSky({ sun, ambient }: Lights) {
    const { uSky, uLine, uPoche, uName, uLamps } = this.world.uniforms;
    const { dusk } = this.view;
    const next = Math.max(1, skyColors.findIndex(({ at }) => at >= dusk));
    const [from, to] = [skyColors[next - 1], skyColors[next]];
    const amount = Math.min(1, Math.max(0, (dusk - from.at) / (to.at - from.at)));
    const night = smoothstep(0.5, 0.95, dusk);
    const blueprint = this.flatness * night;

    uSky.value.lerpColors(from.sky, to.sky, amount);
    uLine.value.lerpColors(from.line, to.line, amount).lerp(BLUEPRINT_LINE, blueprint);
    uPoche.value.lerpColors(from.wallTop, to.wallTop, amount).lerp(PAPER, blueprint);
    uName.value.copy(uPoche.value).lerp(PAPER, night).lerp(uSky.value, 1 - this.view.name);
    uLamps.value = this.view.lamps * night;

    const sunset = smoothstep(0.1, 0.55, dusk);
    sun.color.lerpColors(SUN_DAY, SUN_DUSK, sunset).lerp(MOON, night);
    sun.intensity = Math.PI * mix(mix(0.64, 0.7, sunset), 0.12, night);
    ambient.color.lerpColors(AMBIENT_DAY, AMBIENT_NIGHT, night);
    ambient.intensity = Math.PI * mix(0.6, 0.22, night);
  }

  private lightRooms(delta: number) {
    const { uRoomGlow, uRoomReveal, uRoomFocus } = this.world.uniforms;
    const { active, hovered, target } = this.journey;
    const starring = roomOfStop(active);
    const night = smoothstep(0.45, 0.9, this.view.dusk);
    this.saber = damp(this.saber, target.saber > SABER_CUE ? 1 : 0, 5, delta);

    rooms.forEach(({ id }, index) => {
      const lit = Math.max(this.view.lamps, id === active ? 1 : 0);
      this.glow[index] = damp(this.glow[index], lit * night, GLOW_LAMBDA, delta);
      this.hover[index] = damp(this.hover[index], hovered === id ? 1 : 0, 11, delta);
      const color = uRoomGlow.value[index].copy(LAMP);
      if (id === "estudio") color.lerp(SABER_LIGHT, this.saber);
      color.multiplyScalar(this.glow[index] * 1.45 + this.hover[index] * 0.32);
      uRoomReveal.value[index] = this.hover[index];
      uRoomFocus.value[index] = damp(uRoomFocus.value[index], id === starring ? 1 : 0, FOCUS_LAMBDA, delta);
    });
  }
}

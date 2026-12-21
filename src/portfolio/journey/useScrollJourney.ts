import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";
import type { Journey } from "./journey";
import { buildStops, type Stop, type StopId, type View, type Viewport } from "./shots";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Al llegar a la casa la cámara sigue subiendo un poco más: es el momento grande de la página. */
const EXTRA_TRAVEL: Partial<Record<StopId, number>> = { casa: 0.55, noche: 0.1 };
/** Las barras del navegador móvil cambian el alto al bajar; eso no amerita recomponer. */
const IGNORED_HEIGHT_CHANGE = 130;

type Options = {
  root: RefObject<HTMLElement | null>;
  journey: Journey;
  enabled: boolean;
  onStopChange: (stop: StopId) => void;
};

export function useScrollJourney({ root, journey, enabled, onStopChange }: Options) {
  useGSAP(
    () => {
      const element = root.current;
      if (!enabled || !element) return;

      let context = gsap.context(() => buildJourney(element, journey, onStopChange));
      let { width, height } = measureViewport(element);

      const rebuildOnResize = () => {
        const next = measureViewport(element);
        if (next.width === width && Math.abs(next.height - height) < IGNORED_HEIGHT_CHANGE) return;
        ({ width, height } = next);
        context.revert();
        context = gsap.context(() => buildJourney(element, journey, onStopChange));
      };
      window.addEventListener("resize", rebuildOnResize);
      return () => {
        window.removeEventListener("resize", rebuildOnResize);
        context.revert();
      };
    },
    { dependencies: [enabled] },
  );
}

function measureViewport(root: HTMLElement): Viewport {
  const hero = root.querySelector<HTMLElement>('[data-sheet]');
  return {
    width: document.documentElement.clientWidth,
    height: window.innerHeight,
    heroHeight: hero?.offsetHeight ?? window.innerHeight,
  };
}

function buildJourney(root: HTMLElement, journey: Journey, onStopChange: (stop: StopId) => void) {
  const viewport = measureViewport(root);
  journey.viewport = viewport;
  const stops = buildStops(viewport);
  const sections = new Map(
    [...root.querySelectorAll<HTMLElement>("[data-stop]")].map((section) => [section.dataset.stop as StopId, section]),
  );

  Object.assign(journey.target, stops[0].arrive);
  buildCameraTimeline(journey.target, stops, sections, viewport);

  for (const { id } of stops) {
    const section = sections.get(id);
    if (!section) continue;
    ScrollTrigger.create({
      trigger: section,
      // La portada empieza por encima del inicio para seguir activa en el scroll 0 exacto.
      start: id === "lamina" ? "top 10%" : "top 42%",
      end: id === "lamina" ? "bottom 110%" : "bottom 58%",
      onToggle: ({ isActive }) => {
        section.dataset.active = String(isActive);
        if (!isActive) return;
        journey.arriveAt(id);
        onStopChange(id);
      },
    });
    if (section.dataset.side) trackReading(section, journey);
  }
  ScrollTrigger.refresh();
}

/** El texto solo se muestra con la cámara ya casi quieta; en el trayecto taparía el cuarto. */
function trackReading(section: HTMLElement, journey: Journey) {
  const heading = section.querySelector<HTMLElement>("[data-leader]");
  ScrollTrigger.create({
    trigger: section,
    start: "top 12%",
    end: "bottom 90%",
    onToggle: ({ isActive }) => {
      section.dataset.reading = String(isActive);
      if (isActive) journey.leaderSource = heading;
      else if (journey.leaderSource === heading) journey.leaderSource = null;
    },
  });
}

function buildCameraTimeline(
  target: View,
  stops: Stop[],
  sections: Map<StopId, HTMLElement>,
  { height }: Viewport,
) {
  const timeline = gsap.timeline({ defaults: { overwrite: false } });
  let previousEnd = 0;
  let previousRise = stops[0].leave.rise;

  for (const { id, arrive, leave } of stops.slice(1)) {
    const section = sections.get(id);
    if (!section) continue;
    const arrival = section.offsetTop + (EXTRA_TRAVEL[id] ?? 0) * height;
    const departure = Math.max(arrival + 1, section.offsetTop + section.offsetHeight - height);
    const travel = arrival - previousEnd;

    const { rise, ...camera } = arrive;
    timeline.to(target, { ...camera, duration: travel, ease: "sine.inOut" }, previousEnd);
    // Primero se inclina la hoja y después crecen los muros; al volver a plano, al revés.
    const growing = rise > previousRise;
    timeline.to(
      target,
      { rise, duration: travel * 0.8, ease: "none" },
      previousEnd + (growing ? travel * 0.2 : 0),
    );
    timeline.to(target, { ...leave, duration: departure - arrival, ease: "none" }, arrival);

    previousEnd = departure;
    previousRise = leave.rise;
  }

  ScrollTrigger.create({ animation: timeline, start: 0, end: previousEnd, scrub: true });
}

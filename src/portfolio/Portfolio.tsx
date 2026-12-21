"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { projects } from "@/content/facts";
import { LanguageProvider, useContent } from "@/content/language";
import type { Language } from "@/content/languages";
import { roomAnchor, roomNamesIn } from "./house/roomNames";
import { Journey } from "./journey/journey";
import { roomOfStop, type StopId } from "./journey/shots";
import { useScrollJourney } from "./journey/useScrollJourney";
import { LanguageToggle } from "./LanguageToggle";
import { MiniPlan } from "./plan2d/MiniPlan";
import styles from "./portfolio.module.css";
import { OverlayElements } from "./scene/overlayElements";
import { SiteNav } from "./SiteNav";
import { AboutSection } from "./sections/AboutSection";
import { ClosingSection } from "./sections/ClosingSection";
import { Hero } from "./sections/Hero";
import { ProjectSection } from "./sections/ProjectSection";
import { ServicesSection } from "./sections/ServicesSection";
import { StackSection } from "./sections/StackSection";
import { WorkStyleSection } from "./sections/WorkStyleSection";
import { useSceneSupport } from "./useSceneSupport";

const SceneCanvas = dynamic(() => import("./scene/SceneCanvas"), { ssr: false });

const NIGHT_STOPS: StopId[] = ["flota", "academico", "patio", "estudio", "leyenda", "notas", "noche"];
const INTERACTIVE = "a, button, [data-text]";

export function Portfolio({ initialLanguage }: { initialLanguage: Language }) {
  return (
    <LanguageProvider initialLanguage={initialLanguage}>
      <House />
    </LanguageProvider>
  );
}

function House() {
  const content = useContent();
  const root = useRef<HTMLDivElement>(null);
  const [journey] = useState(() => new Journey());
  const [overlay] = useState(() => new OverlayElements());
  const { attachSurface, attachLeader, attachLeaderDot, attachRoomTag } = overlay;
  const [stop, setStop] = useState<StopId>("lamina");
  const [planView, setPlanView] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const isScene = useSceneSupport() && !sceneFailed;

  const changeStop = useCallback((next: StopId) => setStop(next), []);
  useScrollJourney({ root, journey, enabled: isScene, onStopChange: changeStop });

  useEffect(() => journey.setRoomNames(roomNamesIn(content)), [journey, content]);

  const togglePlanView = () => {
    journey.setPlanView(!planView);
    setPlanView(!planView);
  };

  const isOverHouse = (target: EventTarget) => target instanceof Element && !target.closest(INTERACTIVE);

  const trackPointer = (event: PointerEvent) =>
    journey.trackPointer(event, event.pointerType === "mouse" && isOverHouse(event.target));

  const visitRoom = ({ target }: MouseEvent) => {
    if (!isOverHouse(target)) return;
    const room = journey.roomUnderPointer();
    if (room) document.getElementById(roomAnchor(room))?.scrollIntoView();
  };

  const controls = (
    <div className={styles.controls}>
      {isScene && (
        <>
          <button type="button" className={styles.viewToggle} onClick={togglePlanView} hidden={stop === "lamina"}>
            {planView ? content.ui.showModel : content.ui.showPlan}
          </button>
          <MiniPlan activeRoom={roomOfStop(stop)} hidden={stop === "lamina"} />
        </>
      )}
      <LanguageToggle />
    </div>
  );

  return (
    <div
      ref={(element) => {
        root.current = element;
        attachSurface(element);
      }}
      className={styles.plano}
      data-mode={isScene ? "scene" : "static"}
      data-tone={NIGHT_STOPS.includes(stop) ? "night" : "day"}
      data-ready={sceneReady}
      onPointerMove={trackPointer}
      onPointerDown={trackPointer}
      onPointerLeave={() => journey.releasePointer()}
      onClick={visitRoom}
    >
      {isScene && (
        <div className={styles.stage} aria-hidden="true">
          <SceneCanvas
            journey={journey}
            overlay={overlay}
            onReady={() => setSceneReady(true)}
            onFailure={() => setSceneFailed(true)}
          />
          <svg className={styles.leader}>
            <polyline ref={attachLeader} />
            <circle ref={attachLeaderDot} r="6" />
          </svg>
          <span className={styles.roomTag} ref={attachRoomTag} />
        </div>
      )}
      {/* Sin escena el menú no acompaña al scroll: se queda arriba, en la portada. */}
      <SiteNav stop={isScene ? stop : "lamina"} />
      {controls}
      <main className={styles.content}>
        <Hero showDrawing={!isScene} />
        {isScene && <div className={styles.rising} data-stop="casa" />}
        <ServicesSection showDrawing={!isScene} />
        {projects.map((project, index) => (
          <ProjectSection
            key={project.id}
            project={project}
            side={index % 2 === 0 ? "left" : "right"}
            showDrawing={!isScene}
          />
        ))}
        <AboutSection showDrawing={!isScene} />
        <StackSection showDrawing={!isScene} />
        <WorkStyleSection />
        <ClosingSection showDrawing={!isScene} />
      </main>
    </div>
  );
}

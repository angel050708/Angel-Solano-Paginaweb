import { useSyncExternalStore } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

let webglAvailable: boolean | null = null;

function canUseWebgl(): boolean {
  if (webglAvailable === null) {
    const context = document.createElement("canvas").getContext("webgl2");
    webglAvailable = context !== null;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webglAvailable;
}

function subscribe(notify: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

/** Falso si no hay WebGL o si la persona pidió menos movimiento: ahí se muestra la versión quieta. */
export function useSceneSupport(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => !window.matchMedia(REDUCED_MOTION).matches && canUseWebgl(),
    () => true,
  );
}

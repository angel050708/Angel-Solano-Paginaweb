import type { Content } from "@/content/es";
import { projects } from "@/content/facts";
import type { RoomId } from "./plan";

export type RoomNames = Record<RoomId, string>;

export function roomNamesIn(content: Content): RoomNames {
  return Object.fromEntries([
    ...projects.map(({ id }) => [id, content.projects[id].name]),
    ["patio", content.about.title],
    ["estudio", content.contact.title],
  ]) as RoomNames;
}

/** Ancla de la sección que corresponde a cada cuarto. */
export const roomAnchor = (room: RoomId) => (room === "estudio" ? "contacto" : room);

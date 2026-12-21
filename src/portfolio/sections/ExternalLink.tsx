import type { ComponentProps } from "react";

/** Enlace a otro sitio: pestaña nueva y sin darle acceso a esta ventana ni a la dirección de origen. */
export function ExternalLink(props: Omit<ComponentProps<"a">, "target" | "rel">) {
  return <a {...props} target="_blank" rel="noopener noreferrer" />;
}

# Página web de Angel Solano

Portafolio de una página: el plano de una casa que se levanta en 3D mientras se baja. Cada cuarto es un proyecto.
Hecho con Next.js, TypeScript, three.js (React Three Fiber) y GSAP. Se exporta como sitio estático.

```bash
npm ci
npm run dev
npm run lint
npm run typecheck
npm run build   # genera /out, con las cabeceras de seguridad en /out/_headers
```

## Dónde cambiar cada cosa

| Qué | Archivo |
| --- | --- |
| Textos en español e inglés | `src/content/es.ts` y `src/content/en.ts` |
| Correo, LinkedIn, enlaces de proyectos y stack | `src/content/facts.ts` |
| Iconos de tecnologías | `src/content/techIcons.ts` |
| Cuartos, muros y medidas de la casa | `src/portfolio/house/` |
| Cámara de cada parada | `src/portfolio/journey/shots.ts` |
| Secciones | `src/portfolio/sections/` |

Para publicar el correo o LinkedIn basta con cambiar su `null` en `contactLinks`, dentro de `facts.ts`.

## Seguridad

El sitio no tiene servidor, base de datos, formularios ni cookies. `scripts/security-headers.mjs` agrega una política
de contenido que solo permite los scripts propios, impide mostrar la página dentro de otra y apaga cámara, micrófono y
ubicación. Cloudflare Pages lee ese archivo; en otro servicio habría que configurar las mismas cabeceras.

## Publicar en Cloudflare Pages

Comando de compilación `npm run build`, carpeta de salida `out`, Node 22 o superior.

Los otros dos conceptos que se exploraron siguen en las ramas `mockup/duelo` y `mockup/ticket`.

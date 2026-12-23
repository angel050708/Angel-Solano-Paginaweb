# Dirección creativa: tres mockups

Fecha: 2026-12-21. **Angel eligió Plano**, que hoy es el sitio. Duelo y Ticket quedan en sus ramas `mockup/*`.

## Lo que vimos en las referencias

Se capturaron 59 portafolios de `emmabostian/developer-portfolios` y `Evavic44/portfolio-ideas`.
La mayoría repite: "Hola, soy X", foto redonda, fondo casi negro, tarjetas iguales, barra de iconos.
Los memorables tienen un objeto propio que organiza toda la página.
Regla para los tres: **un objeto, sacado de la vida real de Angel, que el scroll maneja**.

## Reglas comunes

- Una página. Texto sencillo y corto, solo desde `src/content/profile.ts`. No inventar cifras, clientes ni experiencia.
- Nada de: "Hola, soy", etiquetas en mayúsculas sobre cada título, tarjetas idénticas, números 01/02/03, flechas en los botones, una palabra del título en otro color, aparecer-y-subir en cada sección.
- Un momento grande por sección; lo demás quieto.
- `prefers-reduced-motion`: mismo contenido, sin movimiento ligado al scroll.
- 375 px a 1920 px sin scroll horizontal. Teclado y foco visible. HTML real para todo el texto (el canvas es decorativo).
- Solo `transform`, `opacity` y `clip-path` animados en DOM. WebGL con `dpr` máximo 1.75 y pausa fuera de pantalla.
- Diseño original: no usar logos, nombres, personajes, música ni empuñaduras de Star Wars.

## 1. Duelo (React Three Fiber)

Objeto: un sable de doble hoja, en 3D. Es la única luz de la página: lo que no alumbra no se ve.

- Entrada: empuñadura apagada en la oscuridad. Se enciende, las dos hojas salen hacia los lados y su luz descubre el nombre, enorme, en la pared de atrás.
- Scroll: el sable gira y baja con el lector. En cada proyecto da un tajo: el panel se parte por la línea del corte y las dos mitades se abren para mostrarlo. El borde queda al rojo y se enfría.
- Interacción: el puntero mueve el sable con inercia; chispas al chocar. Selector de cristal (rojo, azul, verde, violeta, ámbar) que cambia la luz de todo. Zumbido sintetizado con WebAudio, apagado por defecto.
- Cierre: las hojas se guardan, todo queda oscuro y solo brilla, quemado en la pared, "I make it happen." con el contacto.
- Color: negro `#000000`, pared `#3A0A12`, hoja `#FF2A2A`, núcleo `#FFF1EC`, hueso `#E9DCD3`, acero `#8B8F97`.
- Tipografía: Anybody (variable en ancho, el título se ensancha con la luz) e Instrument Sans para leer.

## 2. Plano (three.js + GSAP ScrollTrigger)

Objeto: la casa-taller de Angel dibujada como plano. Sale de Roomify, su app que convierte planos en 3D.

- Entrada: hoja en blanco; las líneas del plano se dibujan solas y el nombre queda acotado como una medida más.
- Scroll: la cámara pasa de planta a isométrica y las paredes se levantan. Luego recorre cuarto por cuarto; cada uno es un proyecto con muebles que lo cuentan (cancha y barras de probabilidad para Línea Justa, autos en el garaje para Vehicle Tracker, pupitres para el Portal académico, perchero y mostrador para la tienda Sport ESNTLS, muro de fotos para la red social, mesa de dibujo para Roomify).
- Los proyectos en construcción se quedan a medio levantar: líneas punteadas y andamios.
- Interacción: pasar por un cuarto lo enciende; clic lleva a él. Botón para volver a verlo como plano 2D.
- Cierre: anochece mientras se avanza; al final las ventanas brillan y en el estudio queda encendido un sable colgado en la pared, junto al contacto.
- Color: papel `#DDE5E1`, tinta `#1F2A6B`, naranja `#FF7A1A`, mantequilla `#FFD15C`, piscina `#1D8A8A`, noche `#141A45`.
- Tipografía: Familjen Grotesk en todo, con contrastes fuertes de tamaño.

## 3. Ticket (Motion + CSS 3D + canvas)

Objeto: una impresora térmica de punto de venta. Sale del trabajo de Angel con sistemas POS.

- Entrada: la impresora arranca y saca el papel línea por línea con el nombre en matriz de puntos gigante.
- Scroll: imprime el portafolio. Es un recibo continuo con curvatura, sombra y leve balanceo; el avance va a tirones, como una impresora real.
- Proyectos: son los artículos del recibo, cada uno con su código de barras. Al pasar el lector láser (el puntero) sobre el código, se imprime un cupón con el detalle y el dibujo del proyecto en trama de puntos.
- Interacción: el papel se puede arrancar arrastrándolo; se rompe en dientes, cae y sale uno nuevo. Los que están en construcción llevan un sello de goma.
- Cierre: la línea roja del lector crece, se vuelve hoja de sable y corta el recibo en diagonal. Las mitades caen y queda el contacto con un código QR real a GitHub.
- Color: piso `#FFC800`, papel `#FFFFFF`, tinta térmica `#2B2A6B`, carcasa `#23252B`, láser `#E4002B`.
- Tipografía: Doto (matriz de puntos) en grande y Spline Sans Mono para el recibo, porque un recibo sí es monoespaciado.

## Equipo

| Rol | Quién | Rama |
| --- | --- | --- |
| Dirección creativa e integración | sesión principal | `main` |
| Senior de gráficos 3D | agente | `mockup/duelo` |
| Senior de animación y escena | agente | `mockup/plano` |
| Senior de interacción | agente | `mockup/ticket` |
| QA, accesibilidad y rendimiento | agente, después de integrar | `main` |

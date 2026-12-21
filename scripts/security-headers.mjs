/**
 * Corre después de `next build` y escribe /out/_headers, el archivo que Cloudflare Pages
 * lee para enviar cabeceras HTTP. La política de contenido solo deja correr los scripts
 * de este sitio: los que Next incrusta en el HTML se autorizan uno por uno con su huella.
 */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
/** Cloudflare ignora las líneas más largas. */
const MAX_LINE = 2000;
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;

const pages = readdirSync(OUT, { recursive: true }).filter((file) => file.endsWith(".html"));

const hashes = new Set(
  pages.flatMap((page) =>
    [...readFileSync(join(OUT, page), "utf8").matchAll(INLINE_SCRIPT)].map(
      ([, code]) => `'sha256-${createHash("sha256").update(code).digest("base64")}'`,
    ),
  ),
);

const contentSecurityPolicy = [
  "default-src 'none'",
  `script-src 'self' ${[...hashes].join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const headers = `/*
  Content-Security-Policy: ${contentSecurityPolicy}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
`;

const longest = Math.max(...headers.split("\n").map((line) => line.length));
if (longest > MAX_LINE) throw new Error(`Una cabecera mide ${longest} caracteres; el máximo es ${MAX_LINE}.`);

writeFileSync(join(OUT, "_headers"), headers);
console.log(`_headers: ${pages.length} páginas, ${hashes.size} scripts autorizados, línea más larga ${longest}.`);

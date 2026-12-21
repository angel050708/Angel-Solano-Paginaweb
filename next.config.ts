import type { NextConfig } from "next";

// Sitio 100 % estático: `next build` deja en /out lo que Cloudflare Pages publica gratis.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // Hay un layout raíz por idioma, así que la página 404 necesita ser global.
  experimental: { globalNotFound: true },
  images: { unoptimized: true },
  turbopack: { root: __dirname },
};

export default nextConfig;

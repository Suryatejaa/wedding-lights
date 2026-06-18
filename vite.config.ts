import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "path";

const rawPort = process.env.PORT || "5173";
const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH || "/";

function escapeHtmlAttribute(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function weddingMetadata() {
  const dataPath = path.resolve(import.meta.dirname, "public/data.json");
  const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  const title = `${data.groom.name} weds ${data.bride.name}`;
  const description = `Join us on ${data.event.dateCard} at ${data.venue.name}, ${data.event.location}.`;
  const productionHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "wedding-lights.vercel.app";
  const siteUrl = `https://${productionHost}`;

  return {
    name: "wedding-metadata",
    transformIndexHtml(html: string) {
      return html
        .replaceAll("__PAGE_TITLE__", escapeHtmlAttribute(title))
        .replaceAll("__PAGE_DESCRIPTION__", escapeHtmlAttribute(description))
        .replaceAll("__PAGE_URL__", escapeHtmlAttribute(siteUrl))
        .replaceAll("__PAGE_IMAGE__", escapeHtmlAttribute(`${siteUrl}/opengraph.jpg`));
    },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [
    weddingMetadata(),
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});

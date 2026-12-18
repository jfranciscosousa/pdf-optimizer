import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { ghostscriptAssets } from "./scripts/ghostscript-assets.ts";

const localizedRoutes = [
  "",
  "optimize",
  "merge",
  "split",
  "license",
  "privacy",
];
const legacyRoutes = ["optimize", "merge", "split", "license", "privacy"];
const prerenderPages = [
  { path: "/" },
  ...legacyRoutes.map((route) => ({ path: `/${route}` })),
  ...["en", "pt"].flatMap((locale) =>
    localizedRoutes.map((route) => ({
      path: route ? `/${locale}/${route}` : `/${locale}`,
    })),
  ),
];

export default defineConfig(({ command, isPreview }) => ({
  resolve: { tsconfigPaths: true },
  worker: {
    format: "es",
  },
  server: {
    port: 3000,
  },
  plugins: [
    ghostscriptAssets(),
    (command === "build" || isPreview) &&
      cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: false,
        crawlLinks: false,
        failOnError: true,
        autoSubfolderIndex: false,
      },
      pages: prerenderPages,
    }),
    viteReact({
      exclude: [/src\/worker\//],
    }),
    tailwindcss(),
  ],
}));

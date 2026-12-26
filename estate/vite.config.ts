import { defineConfig, type Plugin } from "vite";

// Two production shapes:
// - default build: fully self-contained (Babylon + Havok WASM inlined),
//   for local/offline use;
// - `--mode pages` build: only our code is bundled, Babylon/Havok load from
//   esm.sh via an import map. This is the GitHub Pages copy in
//   ../estate-live/, because a single 7.4 MB vendor chunk cannot be
//   published through the repository API in one request.

const importMapPlugin: Plugin = {
  name: "estate-import-map",
  transformIndexHtml(html: string) {
    const importMap = {
      imports: {
        "@babylonjs/core": "https://esm.sh/@babylonjs/core@9.40.0",
        "@babylonjs/core/Physics/v2": "https://esm.sh/@babylonjs/core@9.40.0/Physics/v2",
        "@babylonjs/havok": "https://esm.sh/@babylonjs/havok@1.3.14",
      },
    };
    return html.replace(
      "</head>",
      `    <script type="importmap">${JSON.stringify(importMap)}</script>\n  </head>`,
    );
  },
};

export default defineConfig(({ mode }) => {
  const useCdn = mode === "pages";
  return {
  base: "./",
  plugins: useCdn ? [importMapPlugin] : [],
  build: {
    // Inline the Havok WASM (and any other asset) into the JS bundle so
    // the offline production site is self-contained text files.
    assetsInlineLimit: 5_000_000,
    chunkSizeWarningLimit: 12_000,
    rollupOptions: {
      external: useCdn
        ? ["@babylonjs/core", "@babylonjs/core/Physics/v2", "@babylonjs/havok"]
        : [],
      output: {
        manualChunks(id: string) {
          if (id.includes("@babylonjs/havok")) return "havok";
          if (id.includes("@babylonjs/core")) return "babylon";
          return undefined;
        },
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },
  };
});

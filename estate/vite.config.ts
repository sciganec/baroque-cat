import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    // Inline the Havok WASM (and any other asset) into the JS bundle so the
    // production site is three text files: index.html, one JS, one CSS.
    // That keeps the GitHub Pages copy in ../estate-live/ trivially
    // publishable and the offline bundle self-contained.
    assetsInlineLimit: 5_000_000,
    chunkSizeWarningLimit: 12_000,
    rollupOptions: {
      output: {
        // Split Babylon into several chunks so the committed GitHub Pages
        // copy can be published in pieces (single-file pushes have a
        // request-size limit) and browsers can cache vendor code.
        manualChunks(id: string) {
          if (id.includes("@babylonjs/havok")) return "havok";
          if (id.includes("@babylonjs/core")) {
            let hash = 0;
            for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
            return `babylon-${hash % 8}`;
          }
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
});

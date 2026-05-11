import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { readFileSync, writeFileSync, mkdirSync } from "fs";

export default defineConfig({
  plugins: [
    react(),
    // Post-build: write clean popup/index.html with fixed asset paths
    {
      name: "fix-popup-html",
      closeBundle() {
        const rawHtml = readFileSync("dist/src/popup/index.html", "utf-8");
        // Convert paths relative to dist/src/popup/ → relative to dist/popup/
        // e.g. ../../popup/foo.js → ./foo.js
        //      ../../assets/foo.css → ../assets/foo.css
        const fixedHtml = rawHtml
          .replace(/\.\.\/\.\.\/popup\//g, "./")
          .replace(/\.\.\/\.\.\/assets\//g, "../assets/");
        mkdirSync("dist/popup", { recursive: true });
        writeFileSync("dist/popup/index.html", fixedHtml);
      },
    },
  ],
  base: "./",
  publicDir: "public",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        "src/popup/index": resolve(__dirname, "src/popup/index.html"),
        "service-worker": resolve(
          __dirname,
          "src/background/service-worker.ts"
        ),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === "service-worker") {
            return "background/service-worker.js";
          }
          return "popup/[name]-[hash].js";
        },
        chunkFileNames: "popup/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
      },
    },
  },
});

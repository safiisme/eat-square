import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import path from "path";
// Builds into the repo root, which GitHub Pages serves. Photos live in ../img.
export default {
  base: "/eat-square/",
  publicDir: false,
  plugins: [react(), tailwind()],
  resolve: { alias: { "@": path.resolve("src") } },
  build: { outDir: "..", emptyOutDir: false },
};

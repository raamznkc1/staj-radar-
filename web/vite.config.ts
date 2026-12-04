import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// "./" sayesinde site GitHub Pages'te alt klasörde (kullanici.github.io/staj-radari) de çalışır.
export default defineConfig({
  plugins: [react()],
  base: "./",
});

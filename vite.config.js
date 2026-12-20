import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" : le site fonctionne aussi bien sur GitHub Pages (/portfolio/) qu'à la racine d'un domaine.
export default defineConfig({
  base: "./",
  plugins: [react()],
});

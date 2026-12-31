import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  // Uploaded projects are stored per address, so the port must stay the same
  server: { port: 4173, strictPort: true },
  preview: { port: 4173, strictPort: true }
});

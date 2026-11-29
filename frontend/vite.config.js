import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const polling = process.env.CHOKIDAR_USEPOLLING === "true";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 8080,
    strictPort: true,
    watch: polling ? { usePolling: true, interval: 300 } : undefined,
  },
});

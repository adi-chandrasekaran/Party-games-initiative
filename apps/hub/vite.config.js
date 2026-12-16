import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  publicDir: process.env.HUB_PUBLIC_DIR || "public",
  build: {
    outDir: process.env.HUB_DIST_DIR || "dist",
  },
  server: {
    proxy: {
      "/api": {
        target: process.env.PLATFORM_PROXY_URL || "http://127.0.0.1:8787",
        changeOrigin: true,
      },
    },
  },
});

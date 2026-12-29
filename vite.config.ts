import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "serve-content-labs",
      configureServer(server) {
        server.middlewares.use((request, _response, next) => {
          if (request.url?.startsWith("/labs/")) request.url = `/content${request.url}`;
          next();
        });
      },
    },
  ],
  base: "./",
  server: {
    host: true,
    allowedHosts: true,
    strictPort: false,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});

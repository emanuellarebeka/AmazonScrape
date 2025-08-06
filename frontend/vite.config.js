import { defineConfig } from "vite";

export default defineConfig({
  server: {
    proxy: {
      "/api": "http://localhost:3000", // Redireciona chamadas API para o backend Bun
    },
  },
});

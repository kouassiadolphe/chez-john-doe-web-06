import { defineConfig } from 'vite'
import legacy from "@vitejs/plugin-legacy";

// https://vite.dev/config/
export default defineConfig({
  plugins: [legacy({ targets: ["defaults", "not IE 11"] })],
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  server: {
    proxy: { "/api": "http://localhost:3000" },
  },
})

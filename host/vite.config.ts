import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "host",
      remotes: {
        catalog: "http://localhost:5174/assets/remoteEntry.js",
        cart: "http://localhost:5175/assets/remoteEntry.js"
      },
      shared: {
        react: { singleton: true, requiredVersion: "^18.3.1" },
        "react-dom": { singleton: true, requiredVersion: "^18.3.1" },
        "react-router-dom": { singleton: true, requiredVersion: "^6.26.2" },
        "react-redux": { singleton: true, requiredVersion: "^9.1.2" },
        "@reduxjs/toolkit": { singleton: true, requiredVersion: "^2.2.7" },
        "@mfe/shared": { singleton: true }
      }
    })
  ],
  resolve: {
    alias: {
      "@mfe/shared": fileURLToPath(new URL("../shared", import.meta.url))
    }
  },
  build: {
    target: "esnext",
    modulePreload: false,
    cssCodeSplit: false
  }
});

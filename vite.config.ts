import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  devtools: {
    apply: "serve",
  },

  plugins: [
    react({}),
    tailwindcss(),
  ],

  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },

  build: {
    target: "es2022",
    sourcemap: false,
    cssCodeSplit: true,

    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react-vendor",
              test: /node_modules[\\/](react|react-dom|scheduler)([\\/]|$)/,
              priority: 30,
              includeDependenciesRecursively: false,
            },
            {
              name: "three-vendor",
              test: /node_modules[\\/](three|@react-three|three-stdlib)([\\/]|$)/,
              priority: 20,
              includeDependenciesRecursively: false,
            },
            {
              name: "motion-vendor",
              test: /node_modules[\\/](framer-motion|motion|motion-dom|motion-utils)([\\/]|$)/,
              priority: 10,
              includeDependenciesRecursively: false,
            },
          ],
        },
      },
    },
  },
});
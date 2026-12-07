import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";

const isLibBuild =
  process.env.BUILD_MODE === "lib" ||
  process.env.npm_lifecycle_event === "build" ||
  process.env.npm_lifecycle_event === "build:fast";

export default defineConfig({
  plugins: [
    react(),
    ...(isLibBuild
      ? [
          dts({
            insertTypesEntry: true,
            include: ["src"],
            exclude: [
              "src/demo/**/*",
              "src/**/*.stories.tsx",
              "src/**/*.test.tsx",
              "src/**/*.test.ts",
            ],
          }),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5176,
    open: false,
    host: true,
  },
  build: isLibBuild
    ? {
        target: "esnext",
        minify: "esbuild",
        lib: {
          entry: {
            "mui-datetime-picker": resolve(__dirname, "src/index.ts"),
            hooks: resolve(__dirname, "src/hooks.ts"),
            validation: resolve(__dirname, "src/validation.ts"),
            themeAugmentation: resolve(__dirname, "src/themeAugmentation.ts"),
            AdapterDayjs: resolve(__dirname, "src/adapters/AdapterDayjs.ts"),
            AdapterLuxon: resolve(__dirname, "src/adapters/AdapterLuxon.ts"),
            AdapterDateFns: resolve(__dirname, "src/adapters/AdapterDateFns.ts"),
            AdapterMoment: resolve(__dirname, "src/adapters/AdapterMoment.ts"),
            AdapterNative: resolve(__dirname, "src/adapters/AdapterNative.ts"),
          },
          formats: ["es"],
          fileName: (_, entryName) => `${entryName}.es.js`,
        },
        rollupOptions: {
          external: [
            "react",
            "react-dom",
            "react/jsx-runtime",
            "@mui/material",
            "@mui/icons-material",
            "@emotion/react",
            "@emotion/styled",
            /^@mui\/material\//,
            /^@mui\/icons-material\//,
            "dayjs",
            /^dayjs\//,
            "luxon",
            "date-fns",
            /^date-fns\//,
            "moment",
            /^moment\//,
          ],
        },
        sourcemap: true,
        emptyOutDir: true,
      }
    : {
        outDir: "dist-demo",
        sourcemap: true,
      },
});

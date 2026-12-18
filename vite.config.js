import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
export default defineConfig({
  build: { license: { fileName: "dependencies.md" } },
  plugins: [
    {
      name: "anna-attribution",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "LICENSE.txt",
          source: readFileSync("LICENSE", "utf8"),
        });
      },
    },
  ],
});

import { globSync } from "node:fs";
import { join } from "node:path";

import type { UserConfig } from "tsdown";

import { defineTsdownConfig } from "@auaust/engrenage/tsdown";
import { map } from "@auaust/toolkit/array";

import { readCodeVersion } from "#code";

import manifest from "#package.json" with { type: "json" };

const definePackage = defineTsdownConfig.at(import.meta.url)();

const build = {
  version: manifest.version,
  code: await readCodeVersion(
    import.meta.dirname,
    join(import.meta.dirname, "dist"),
  ),
};

const overlay: UserConfig = {
  entry: { overlay: "browser/entry.ts" },
  format: "iife",
  platform: "browser",
  target: "baseline-widely-available",
  outDir: "dist/browser",
  minify: true,
  define: { protomaticBuild: JSON.stringify(build) },
  dts: false,
  deps: { alwaysBundle: [/./] },
};

const injected: UserConfig = {
  outDir: "dist/injected",
  minify: false,
  dts: false,
  outputOptions: { entryFileNames: "[name].js" },
  deps: { alwaysBundle: [/./] },
};

/**
 * One configuration for each, as a script given as text imports nothing.
 */
function defineScripts(folder: string, config: UserConfig): UserConfig[] {
  return map(
    globSync(`injected/${folder}/*.ts`, {
      cwd: import.meta.dirname,
      exclude: ["**/*.d.ts"],
    }),
    (entry) => {
      return {
        ...injected,
        ...config,
        entry: [entry],
      };
    },
  );
}

/**
 * Keeps `import.meta`, which a module of a page needs.
 */
const pageScripts = defineScripts("page", {
  format: "es",
  platform: "browser",
  target: "baseline-widely-available",
});

const sessionScripts = defineScripts("session", {
  format: "iife",
  globalName: "injected",
  platform: "node",
  target: "node24",
});

export default async (...parameters: Parameters<typeof definePackage>) => {
  return [
    await definePackage(...parameters),
    overlay,
    ...pageScripts,
    ...sessionScripts,
  ];
};

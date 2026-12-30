import { globSync } from "node:fs";
import { join } from "node:path";

import type { UserConfig } from "tsdown";

import { defineTsdownConfig } from "@auaust/engrenage/tsdown";
import { map } from "@auaust/toolkit/array";

import { readCodeVersion } from "#foundation/code";

import manifest from "#package.json" with { type: "json" };

const definePackage = defineTsdownConfig.at(import.meta.url)();

const build = {
  version: manifest.version,
  code: await readCodeVersion(
    import.meta.dirname,
    join(import.meta.dirname, "dist"),
  ),
};

const injected: UserConfig = {
  outDir: "dist/injected",
  minify: false,
  dts: false,
  outputOptions: { entryFileNames: "[name].js" },
  deps: { alwaysBundle: [/./] },
};

const inPage: UserConfig = {
  ...injected,
  platform: "browser",
  target: "baseline-widely-available",
};

/**
 * Those starting the layer or its bar, which hold what they were built from.
 */
const layers = ["page/layer/scripts/overlay.ts", "page/layer/scripts/bar.ts"];

const layerScripts = defineScripts(layers, {
  ...inPage,
  format: "iife",
  minify: true,
  define: { protomaticBuild: JSON.stringify(build) },
});

/**
 * Called from a session with arguments, so given as functions.
 */
const called = [
  "page/reading/measures/scripts/readReached.ts",
  "page/authoring/visits/scripts/restoreState.ts",
];

/**
 * One configuration for each, as a script given as text imports nothing.
 */
function defineScripts(
  entries: readonly string[],
  config: UserConfig,
): readonly UserConfig[] {
  return map(entries, (entry) => {
    return { ...config, entry: [entry] };
  });
}

function findScripts(pattern: string): readonly string[] {
  return globSync(pattern, {
    cwd: import.meta.dirname,
    exclude: ["**/index.ts", ...layers, ...called],
  });
}

/**
 * Keeps `import.meta`, which a module of a page needs.
 */
const pageScripts = defineScripts(findScripts("page/**/scripts/*.ts"), {
  ...inPage,
  format: "es",
});

const calledScripts = defineScripts(called, {
  ...inPage,
  format: "iife",
  globalName: "injected",
});

const sessionScripts = defineScripts(findScripts("src/**/sessions/*.ts"), {
  ...injected,
  format: "iife",
  globalName: "injected",
  platform: "node",
  target: "node24",
});

export default async (...parameters: Parameters<typeof definePackage>) => {
  return [
    await definePackage(...parameters),
    ...layerScripts,
    ...pageScripts,
    ...calledScripts,
    ...sessionScripts,
  ];
};

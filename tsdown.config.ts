import { globSync } from "node:fs";

import type { UserConfig } from "tsdown";

import { defineTsdownConfig } from "@auaust/engrenage/tsdown";
import { map } from "@auaust/toolkit/array";

const definePackage = defineTsdownConfig.at(import.meta.url)();

const overlay: UserConfig = {
  entry: { overlay: "browser/entry.ts" },
  format: "iife",
  platform: "browser",
  target: "baseline-widely-available",
  outDir: "dist/browser",
  minify: true,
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
 * Keeps `import.meta`, which a module of a page needs.
 */
const pageScripts: UserConfig = {
  ...injected,
  entry: ["injected/page/*.ts"],
  format: "es",
  platform: "browser",
  target: "baseline-widely-available",
};

/**
 * One configuration each, as a script taking nothing but code shares none.
 */
const sessionScripts = map(
  globSync("injected/session/*.ts", {
    cwd: import.meta.dirname,
  }),
  (entry): UserConfig => {
    return {
      ...injected,
      entry: [entry],
      format: "iife",
      globalName: "injected",
      platform: "node",
      target: "node24",
    };
  },
);

export default async (...parameters: Parameters<typeof definePackage>) => {
  return [
    await definePackage(...parameters),
    overlay,
    pageScripts,
    ...sessionScripts,
  ];
};

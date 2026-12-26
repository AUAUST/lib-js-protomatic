import type { UserConfig } from "tsdown";

import { defineTsdownConfig } from "@auaust/engrenage/tsdown";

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

export default async (...parameters: Parameters<typeof definePackage>) => {
  return [await definePackage(...parameters), overlay];
};

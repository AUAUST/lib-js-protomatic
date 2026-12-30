import { extname } from "node:path";

import {
  embeddedStylesIn,
  type StyleText,
} from "#project/sources/utils/embeddedStylesIn.ts";

const pages = new Set([
  ".html",
  ".htm",
  ".vue",
  ".svelte",
  ".astro",
  ".liquid",
]);

/**
 * The styles a file holds: all of it, or what its `<style>` elements do.
 */
export function styleTextsIn(file: string, text: string): readonly StyleText[] {
  if (!pages.has(extname(file))) {
    return [{ text, first: 1 }];
  }

  return embeddedStylesIn(text);
}

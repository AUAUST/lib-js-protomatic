import { extname } from "node:path";

import { map } from "@auaust/toolkit/array";

import { lineAt } from "#project/sources/utils/lineAt.ts";

interface StyleText {
  text: string;
  /**
   * The line it starts on.
   */
  first: number;
}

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

  return map(
    [...text.matchAll(/(?<=<style[^>]*>)[^]*?(?=<\/style>)/gu)],
    ({ 0: style, index }) => {
      return { text: style, first: lineAt(text, index) };
    },
  );
}

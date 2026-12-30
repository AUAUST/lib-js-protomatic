import { map } from "@auaust/toolkit/array";

import { lineAt } from "#project/sources/utils/lineAt.ts";

export interface StyleText {
  text: string;
  /**
   * The line it starts on.
   */
  first: number;
}

/**
 * What the `<style>` elements of a text hold.
 */
export function embeddedStylesIn(text: string): readonly StyleText[] {
  return map(
    [...text.matchAll(/(?<=<style[^>]*>)[^]*?(?=<\/style>)/gu)],
    ({ 0: style, index }) => {
      return { text: style, first: lineAt(text, index) };
    },
  );
}

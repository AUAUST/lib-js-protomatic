import { flatMap } from "@auaust/toolkit/array";
import { toLowerCase } from "@auaust/toolkit/string";

import { lineAt } from "#project/sources/utils/lineAt.ts";

export interface PageLink {
  tag: string;
  address: string;
  line: number;
}

const linking = /<!--[^]*?-->|<(?<tag>script|link)\b[^>]*?\s(?:src|href)\s*=\s*(?:"(?<double>[^"]*)"|'(?<single>[^']*)'|(?<bare>[^\s"'>]+))/giu;

/**
 * What the `<script>` and `<link>` elements of a page name, in order, those
 * commented out aside.
 */
export function linksIn(page: string): readonly PageLink[] {
  return flatMap(
    [...page.matchAll(linking)],
    ({ 0: { length }, index, groups }) => {
      const address = groups?.double ?? groups?.single ?? groups?.bare ?? "";

      return groups?.tag === undefined || address === ""
        ? []
        : {
            tag: toLowerCase(groups.tag),
            address,
            line: lineAt(page, index + length - 1),
          };
    },
  );
}

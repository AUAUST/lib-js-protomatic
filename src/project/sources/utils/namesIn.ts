import { map, toReversed } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import type { ElementNames } from "#notes";

/**
 * The names each part of a selector gives, from the last to the first.
 */
export function namesIn(selector: string): readonly ElementNames[] {
  const parts = [
    ...(selector.match(/(?:\[[^\]]*\]|\([^)]*\)|\\.|[^\s>])+/gu) ?? []),
  ];

  const names = map(parts, (part) => {
    const plain = part.replaceAll(
      /(?<!\\)(?:\([^)]*\)|\[[^\]]*\]|:[\w-]+)/gu,
      "",
    );

    return {
      tag: /^[\w-]+/u.exec(plain)?.[0] ?? "",
      id: /#([\w-]+)/u.exec(plain)?.[1] ?? "",
      classes: map(
        [...plain.matchAll(/(?<!\\)\.((?:\\.|[\w-])+)/gu)],
        ([, name = ""]) => name.replaceAll(/\\(.)/gu, "$1"),
      ),
      attributes: fromEntries(
        map(
          [...part.matchAll(/\[(data-[\w-]+)(?:="([^"]*)")?\]/gu)],
          ([, name = "", value = ""]) => [name, value] as const,
        ),
      ),
    };
  });

  return toReversed(names);
}

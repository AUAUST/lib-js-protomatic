import type { ElementNames } from "#sources/types";

/**
 * The names each part of a selector gives, from the last to the first.
 */
export function namesIn(selector: string): readonly ElementNames[] {
  return (
    selector
      .match(/(?:\[[^\]]*\]|\([^)]*\)|\\.|[^\s>])+/gu)
      ?.map((part) => {
        const plain = part.replaceAll(/\([^)]*\)|\[[^\]]*\]|:[\w-]+/gu, "");

        return {
          tag: /^[\w-]+/u.exec(plain)?.[0] ?? "",
          id: /#([\w-]+)/u.exec(plain)?.[1] ?? "",
          classes: [...plain.matchAll(/\.([\w-]+)/gu)].map(
            ([, name = ""]) => name,
          ),
          attributes: Object.fromEntries(
            [...part.matchAll(/\[(data-[\w-]+)(?:="([^"]*)")?\]/gu)].map(
              ([, name = "", value = ""]) => [name, value],
            ),
          ),
        };
      })
      .toReversed() ?? []
  );
}

import { splitSelectors } from "#sources/utils/splitSelectors.ts";

/**
 * What a selector means inside a rule of selector `parent`.
 */
export function nestSelector(parent: string | null, selector: string): string {
  if (parent === null) {
    return selector;
  }

  const around = `:is(${parent})`;

  return splitSelectors(selector)
    .map((part) => {
      return part.includes("&")
        ? part.replaceAll("&", () => around)
        : `${around} ${part}`;
    })
    .join(", ");
}

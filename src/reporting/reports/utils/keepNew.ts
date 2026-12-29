import { filter } from "@auaust/toolkit/array";

/**
 * The texts not told yet, now marked as told, and a word for the rest.
 */
export function keepNew(
  texts: readonly string[],
  told: Set<string>,
): readonly string[] {
  const fresh = filter(texts, (text) => !told.has(text));

  for (const text of fresh) {
    told.add(text);
  }

  return fresh.length < texts.length ? [...fresh, "others as above"] : fresh;
}

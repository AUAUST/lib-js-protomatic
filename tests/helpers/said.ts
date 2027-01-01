import { split } from "@auaust/toolkit/string";

/**
 * What a saved entry holds, its date aside, `meaning` being as its author reads
 * it, without the menu of the texts.
 */
export function said(
  meaning: string,
  text = "",
): { tag: readonly string[]; text: string } {
  const names = split(meaning, " · ");

  return {
    tag: names[0] === "Good" || names[0] === "Bad"
      ? names
      : ["Comment", ...names],
    text,
  };
}

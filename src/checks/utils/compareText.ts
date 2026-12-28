import { findIndex } from "@auaust/toolkit/array";

const longest = 80;

function shorten(text: string): string {
  return text.length > longest ? `${text.slice(0, longest)}…` : text;
}

/**
 * Shows two long texts from shortly before they part.
 */
export function compareText(before: string, after: string): readonly string[] {
  if (before === after) {
    return [];
  }

  const common = findIndex([...before], (letter, index) => {
    return letter !== [...after][index];
  });

  const from = common > longest / 2 ? common - 20 : 0;

  const lead = from > 0 ? "…" : "";

  return [
    `text “${lead}${shorten(before.slice(from))}” → “${lead}${shorten(after.slice(from))}”`,
  ];
}

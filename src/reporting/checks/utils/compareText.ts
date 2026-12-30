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

  let common = 0;

  while (common < before.length && before[common] === after[common]) {
    common += 1;
  }

  const from = common > longest / 2 ? common - 20 : 0;

  const lead = from > 0 ? "…" : "";

  return [
    `text “${lead}${shorten(before.slice(from))}” → “${lead}${shorten(after.slice(from))}”`,
  ];
}

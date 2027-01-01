import { readAsked } from "#reporting/reports/utils/readAsked.ts";
import { writeLines } from "#reporting/reports/utils/writeLines.ts";
import type { ExchangeEntry } from "#exchange";

/**
 * Tells the reply no agent answered yet, as what its comment asks now.
 */
export function writeAsked(
  exchange: readonly ExchangeEntry[],
  isDraft: boolean,
): readonly string[] {
  const asked = readAsked(exchange);

  return asked?.speaker === "author" && asked.text !== null
    ? [
        `Asked now, ${asked.at}${isDraft ? " (draft, may stop short)" : ""}: ${writeLines(asked.text)}`,
      ]
    : [];
}

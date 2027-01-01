import { find } from "@auaust/toolkit/array";

import { readUnanswered, type ExchangeEntry } from "#exchange";

/**
 * The reply no agent answered yet, `null` when there is none.
 */
export function readAsked(
  exchange: readonly ExchangeEntry[],
): ExchangeEntry | null {
  return (
    find(readUnanswered(exchange), (entry) => {
      return entry.speaker === "author" && entry.text !== null;
    }) ?? null
  );
}

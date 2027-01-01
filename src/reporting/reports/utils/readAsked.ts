import { filter } from "@auaust/toolkit/array";

import { readUnanswered, type ExchangeEntry } from "#exchange";

/**
 * The Keep or Drop and the replies no agent answered yet, in order.
 */
export function readAsked(
  exchange: readonly ExchangeEntry[],
): readonly Extract<ExchangeEntry, { speaker: "author" }>[] {
  return filter(
    readUnanswered(exchange),
    (entry): entry is Extract<ExchangeEntry, { speaker: "author" }> => {
      return (
        entry.speaker === "author" &&
        (entry.reply !== null || (entry.choice ?? null) !== null)
      );
    },
  );
}

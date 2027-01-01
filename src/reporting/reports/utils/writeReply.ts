import { filter, join } from "@auaust/toolkit/array";

import { nameEntry } from "#notes";
import { writeLines } from "#reporting/reports/utils/writeLines.ts";
import type { ExchangeEntry } from "#exchange";

type Reply = Extract<ExchangeEntry, { speaker: "author" }>["reply"];

/**
 * A reply after what its author means by it, as their entries are told.
 */
export function writeReply({ tag, text }: NonNullable<Reply>): string {
  return join(
    filter([nameEntry(tag), writeLines(text)], (part) => part !== ""),
    ": ",
  );
}

import {
  filter,
  findLast,
  flatMap,
  includes,
  last as toolkitLast,
} from "@auaust/toolkit/array";

import { readAsked } from "#reporting/reports/utils/readAsked.ts";
import { writeLines } from "#reporting/reports/utils/writeLines.ts";
import type { ExchangeEntry } from "#exchange";
import type { Detail } from "#reporting/reports/types";

const names = {
  "open": "open",
  "taken": "taken",
  "done": "done",
  "passed-on": "passed on",
  "awaiting": "awaiting its author",
} as const;

function writeEntry(entry: ExchangeEntry, isStanding: boolean): string {
  if (entry.speaker === "author") {
    return `Author, ${entry.at}: ${entry.text === null ? "changed the comment" : writeLines(entry.text)}`;
  }

  const { state, note, at } = entry;

  return `${isStanding ? "State:" : "Agent,"} ${names[state]}${at === null ? "" : ` since ${at}`}${note === "" ? "" : `: ${writeLines(note)}`}`;
}

/**
 * Tells what was said of a comment, `State:` opening the answer that stands, but
 * the reply not answered. Shortened, it keeps the last entry of each side.
 */
export function writeExchange(
  exchange: readonly ExchangeEntry[],
  detail: Detail,
): readonly string[] {
  const last = toolkitLast(exchange);

  const told = filter(exchange, (entry) => entry !== readAsked(exchange));

  const kept = [
    findLast(told, ({ speaker }) => speaker === "agent"),
    findLast(told, ({ speaker }) => speaker === "author"),
  ];

  return flatMap(told, (entry) => {
    return detail === "full" || includes(kept, entry)
      ? [writeEntry(entry, entry === last)]
      : [];
  });
}

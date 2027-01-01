import {
  findLast,
  flatMap,
  includes,
  last as toolkitLast,
} from "@auaust/toolkit/array";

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
    return `Author, ${entry.at}: changed the comment`;
  }

  const { state, note, at } = entry;

  return `${isStanding ? "State:" : "Agent,"} ${names[state]}${at === null ? "" : ` since ${at}`}${note === "" ? "" : `: ${note.replaceAll("\n", "\n  ")}`}`;
}

/**
 * Tells what was said of a comment, a line each, `State:` opening the answer
 * that stands. Shortened, it keeps the last entry of each side.
 */
export function writeExchange(
  exchange: readonly ExchangeEntry[],
  detail: Detail,
): readonly string[] {
  const last = toolkitLast(exchange);

  const kept = [
    findLast(exchange, ({ speaker }) => speaker === "agent"),
    findLast(exchange, ({ speaker }) => speaker === "author"),
  ];

  return flatMap(exchange, (entry) => {
    return detail === "full" || includes(kept, entry)
      ? [writeEntry(entry, entry === last)]
      : [];
  });
}

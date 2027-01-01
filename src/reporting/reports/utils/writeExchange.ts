import {
  filter,
  findLast,
  flatMap,
  includes,
  some,
  last as toolkitLast,
} from "@auaust/toolkit/array";

import { choiceNames } from "#notes/constants";
import { readAsked } from "#reporting/reports/utils/readAsked.ts";
import { writeLines } from "#reporting/reports/utils/writeLines.ts";
import { writeReply } from "#reporting/reports/utils/writeReply.ts";
import type { ExchangeEntry } from "#exchange";
import type { Detail } from "#reporting/reports/types";

const names = {
  "open": "open",
  "taken": "taken",
  "done": "done",
  "passed-on": "passed on",
  "awaiting": "awaiting its author",
} as const;

function writeDeed({
  reply,
  choice,
}: Extract<ExchangeEntry, { speaker: "author" }>): string {
  if (choice !== undefined) {
    return choice === null ? "took the choice back" : choiceNames[choice];
  }

  return reply === null ? "changed the comment" : writeReply(reply);
}

function writeEntry(entry: ExchangeEntry, isStanding: boolean): string {
  if (entry.speaker === "author") {
    return `Author, ${entry.at}: ${writeDeed(entry)}`;
  }

  const { state, note, at, edit } = entry;

  return `${isStanding ? "State:" : "Agent,"} ${names[state]}${edit === "proof" ? " as a proof" : ""}${at === null ? "" : ` since ${at}`}${note === "" ? "" : `: ${writeLines(note)}`}`;
}

/**
 * Tells what was said of a comment, `State:` opening the answer that stands, but
 * what is not answered. Shortened, it keeps the last entry of each side.
 */
export function writeExchange(
  exchange: readonly ExchangeEntry[],
  detail: Detail,
): readonly string[] {
  const last = toolkitLast(exchange);

  const asked = readAsked(exchange);

  const told = filter(exchange, (entry) => {
    return !some(asked, (each) => each === entry);
  });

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

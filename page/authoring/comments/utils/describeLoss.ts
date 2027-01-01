import { findLast, some } from "@auaust/toolkit/array";

import { readExchange, type Answers } from "#exchange";
import type { Note } from "#page/authoring/client";

/**
 * Tells what else its author loses, or leaves behind, by deleting a note, `""`
 * when nothing but its own words.
 */
export function describeLoss(note: Note, answers: Answers): string {
  const exchange = readExchange(note, answers);

  if (!some(exchange, ({ speaker }) => speaker === "agent")) {
    return "";
  }

  const handled = findLast(exchange, (entry) => {
    return entry.speaker === "agent" && entry.state === "done";
  });

  return handled?.speaker === "agent" && handled.edit === "proof"
    ? "What was answered goes too. Its proof stays in the code."
    : "What was answered goes too.";
}

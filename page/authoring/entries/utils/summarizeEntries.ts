import { filter, find, join, map } from "@auaust/toolkit/array";

import { isReaction, writeTag, type Entry } from "#notes";

function summarizeReaction({ tag, text }: Entry): string {
  const name = writeTag(tag);

  return text === "" ? name : `${name}: ${text}`;
}

/**
 * The first text of a comment, then its reactions.
 */
export function summarizeEntries(entries: readonly Entry[]): string {
  const text = find(entries, ({ tag }) => !isReaction(tag))?.text ?? "";

  const reactions = map(
    filter(entries, ({ tag }) => isReaction(tag)),
    summarizeReaction,
  );

  return join(
    filter([text, join(reactions, ", ")], (part) => part !== ""),
    " — ",
  );
}

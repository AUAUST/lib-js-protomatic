import { map } from "@auaust/toolkit/array";

import { nameEntry, type Entry } from "#notes";

/**
 * Each entry of a comment after what its author means by it.
 */
export function writeEntries(entries: readonly Entry[]): readonly string[] {
  return map(entries, ({ tag, text }) => {
    return text === "" ? nameEntry(tag) : `${nameEntry(tag)}: ${text}`;
  });
}

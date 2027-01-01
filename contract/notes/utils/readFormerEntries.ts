import { isArray } from "@auaust/toolkit";
import { flatMap, map } from "@auaust/toolkit/array";

import {
  commentName,
  confidentTag,
  textNames,
  verdictNames,
} from "#notes/constants";
import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { readEntries } from "#notes/utils/readEntries.ts";
import { textOf } from "#notes/utils/textOf.ts";
import type { Entry, SavedNote } from "#notes/types";

/**
 * The entries of a comment saved before it held any, its texts and reactions
 * each under a field of their own, dated as it was written.
 */
export function readFormerEntries(saved: SavedNote): readonly Entry[] {
  const {
    confident,
    unsure,
    remember,
    code,
    kinds,
    reactions,
  } = fieldsOf(saved);

  const said = [
    { tag: [commentName, textNames.confident], text: confident },
    { tag: [commentName, textNames.unsure], text: unsure },
    { tag: [commentName, textNames.later], text: remember },
    { tag: [commentName, textNames.code], text: code },
    ...map(isArray(kinds) ? kinds : [], (kind) => {
      const { name, text } = fieldsOf(kind);

      return { tag: [commentName, name], text };
    }),
    ...flatMap(isArray(reactions) ? reactions : [], (reaction) => {
      const { verdict, subject, point, text } = fieldsOf(reaction);

      return verdict === "good" || verdict === "bad"
        ? [{ tag: [verdictNames[verdict], subject, point], text }]
        : [];
    }),
  ];

  const changed = textOf(saved.written) || textOf(saved.changed);

  return readEntries(
    map(said, (entry) => {
      return { ...entry, changed };
    }),
    confidentTag,
  );
}

import { isArray } from "@auaust/toolkit";
import { filter, flatMap, map } from "@auaust/toolkit/array";

import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { isElementSource } from "#notes/utils/isElementSource.ts";
import { readNote } from "#notes/utils/readNote.ts";
import { readReach } from "#notes/utils/readReach.ts";
import { textOf } from "#notes/utils/textOf.ts";
import type {
  CommentKind,
  ElementRecord,
  PageComment,
  Reaction,
  SavedNote,
} from "#notes/types";

function readElement(value: unknown): ElementRecord {
  const {
    name,
    tag,
    path,
    customElement,
    heading,
    text,
    around,
  } = fieldsOf(value);

  return {
    name: textOf(name),
    tag: textOf(tag),
    path: textOf(path),
    customElement: textOf(customElement) || null,
    heading: textOf(heading) || null,
    text: textOf(text),
    around: textOf(around),
  };
}

function readReactions(value: unknown): readonly Reaction[] {
  return flatMap(isArray(value) ? value : [], (reaction) => {
    const { verdict, subject, point, text } = fieldsOf(reaction);

    return verdict === "good" || verdict === "bad"
      ? [
          {
            verdict,
            subject: textOf(subject) || null,
            point: textOf(point) || null,
            text: textOf(text),
          },
        ]
      : [];
  });
}

function readKinds(value: unknown): readonly CommentKind[] {
  return filter(
    map(isArray(value) ? value : [], (kind) => {
      const { name, text } = fieldsOf(kind);

      return { name: textOf(name), text: textOf(text) };
    }),
    ({ name, text }) => {
      return name !== "" && text !== "";
    },
  );
}

/**
 * Reads a comment as this version writes it, what its own did not write empty.
 */
export function readComment(saved: SavedNote): PageComment {
  const {
    element,
    source,
    reach,
    confident,
    unsure,
    remember,
    kinds,
    reactions,
    facts,
  } = fieldsOf(saved);

  return {
    ...readNote(saved),
    element: element === null ? null : readElement(element),
    source: isElementSource(source) ? source : null,
    reach: readReach(reach),
    confident: textOf(confident),
    unsure: textOf(unsure),
    remember: textOf(remember),
    kinds: readKinds(kinds),
    reactions: readReactions(reactions),
    facts: facts ?? null,
  };
}

import { isArray, isString } from "@auaust/toolkit";
import { filter } from "@auaust/toolkit/array";

import { confidentTag } from "#notes/constants";
import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { isElementSource } from "#notes/utils/isElementSource.ts";
import { readEntries } from "#notes/utils/readEntries.ts";
import { readFormerEntries } from "#notes/utils/readFormerEntries.ts";
import { readNote } from "#notes/utils/readNote.ts";
import { readReach } from "#notes/utils/readReach.ts";
import { textOf } from "#notes/utils/textOf.ts";
import type {
  ElementRecord,
  PageComment,
  SavedNote,
  VariantVerdict,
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

function readVerdict(value: unknown): VariantVerdict | null {
  const { choice, among } = fieldsOf(value);

  return choice === "keep" || choice === "drop"
    ? { choice, among: filter(isArray(among) ? among : [], isString) }
    : null;
}

/**
 * Reads a comment as this version writes it, what its own did not write empty.
 */
export function readComment(saved: SavedNote): PageComment {
  const { element, source, reach, entries, verdict, facts } = fieldsOf(saved);

  return {
    ...readNote(saved, confidentTag),
    element: element === null ? null : readElement(element),
    source: isElementSource(source) ? source : null,
    reach: readReach(reach),
    entries: isArray(entries)
      ? readEntries(entries, confidentTag)
      : readFormerEntries(saved),
    verdict: readVerdict(verdict),
    facts: facts ?? null,
  };
}

import { isArray, isString } from "@auaust/toolkit";
import { filter, map } from "@auaust/toolkit/array";

import { commentName } from "#notes/constants";
import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { isBlank } from "#notes/utils/isBlank.ts";
import { textOf } from "#notes/utils/textOf.ts";
import type { Entry, Tag } from "#notes/types";

function readTag(value: unknown, plain: Tag): Tag {
  const names = filter(
    filter(isArray(value) ? value : [], isString),
    (name) => name !== "",
  );

  const [name = commentName, ...precise] = names;

  return name === commentName && precise.length === 0 ? plain : names;
}

/**
 * Reads entries without those saying nothing, `plain` being what one without
 * a meaning is taken for.
 */
export function readEntries(value: unknown, plain: Tag): readonly Entry[] {
  const entries = map(isArray(value) ? value : [], (entry) => {
    const { tag, text, changed } = fieldsOf(entry);

    return {
      tag: readTag(tag, plain),
      text: textOf(text),
      changed: textOf(changed),
    };
  });

  return filter(entries, (entry) => !isBlank(entry));
}

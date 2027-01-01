import { filter } from "@auaust/toolkit/array";
import { min } from "@auaust/toolkit/math";

import type { Entry } from "#notes";
import type { EntryPlace } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";

type Said = Pick<PageComment, "entries" | "replies">;

/**
 * What a comment says once the entry at `former` is taken out, and `entry` put
 * in `list`, where the former one was if it was there, otherwise last.
 */
export function placeEntry(
  { entries, replies }: Said,
  former: EntryPlace | null,
  entry: Entry | null,
  list: EntryPlace["list"],
  stood: EntryPlace | null,
): Said & { at: EntryPlace | null } {
  const left = { entries, replies };

  if (former) {
    left[former.list] = filter(left[former.list], (_, index) => {
      return index !== former.index;
    });
  }

  if (!entry) {
    return { ...left, at: null };
  }

  const others = left[list];

  const index = stood?.list === list
    ? min(stood.index, others.length)
    : others.length;

  return {
    ...left,
    [list]: [...others.slice(0, index), entry, ...others.slice(index)],
    at: { list, index },
  };
}

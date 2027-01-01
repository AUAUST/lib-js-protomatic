import { find, map } from "@auaust/toolkit/array";

import { writeTag, type Tag } from "#notes";
import { followText } from "#page/authoring/entries/utils/followText.ts";
import type { PageComment } from "#page/authoring/client";

/**
 * What a comment changes to hold a text with one meaning, after what it
 * says there already.
 */
export function addEntry(
  { entries }: PageComment,
  tag: Tag,
  text: string,
): Pick<PageComment, "entries"> {
  const held = find(entries, (entry) => writeTag(entry.tag) === writeTag(tag));

  return {
    entries: held
      ? map(entries, (entry) => {
          return entry === held
            ? { ...entry, text: followText(entry.text, text) }
            : entry;
        })
      : [
          ...entries,
          {
            tag,
            text,
            changed: "",
          },
        ],
  };
}

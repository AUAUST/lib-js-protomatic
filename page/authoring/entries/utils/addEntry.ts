import type { Tag } from "#notes";
import type { EntryPlace } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";

/**
 * What a comment changes to hold one more text, and where it then stands.
 */
export function addEntry(
  comment: PageComment,
  tag: Tag,
  text: string,
  list: EntryPlace["list"] = "entries",
): { change: Partial<PageComment>; at: EntryPlace } {
  const entry = {
    tag,
    text,
    changed: "",
  };

  return {
    change: { [list]: [...comment[list], entry] },
    at: { list, index: comment[list].length },
  };
}

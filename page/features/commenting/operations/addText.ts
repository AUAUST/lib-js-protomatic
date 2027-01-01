import { confidentTag } from "#notes/constants";
import { addEntry } from "#page/authoring/entries";
import type { EntryPlace } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";
import type { Writer } from "#page/authoring/writing";

/**
 * Adds to a comment a text whose meaning is still to choose, and tells where it
 * stands, `null` when it is empty.
 */
export function addText(
  writer: Writer<PageComment>,
  id: string,
  text: string,
  list: EntryPlace["list"],
): EntryPlace | null {
  const comment = writer.submission(id)?.comment;

  if (!comment || text === "") {
    return null;
  }

  const { change, at } = addEntry(comment, confidentTag, text, list);

  writer.write(id, change);

  return at;
}

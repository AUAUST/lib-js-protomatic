import type { Attachment } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";

/**
 * What the fields of every attachment hold now.
 */
export function readAttached<Kept extends Note>(
  attachments: readonly Attachment<Kept>[],
): Partial<Kept> {
  return attachments.reduce<Partial<Kept>>((attached, { read }) => {
    return { ...attached, ...read() };
  }, {});
}

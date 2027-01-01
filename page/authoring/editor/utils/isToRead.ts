import { some } from "@auaust/toolkit/array";

import { isHandheld } from "#page/interface/placing";
import type { Attachment } from "#page/authoring/attachments";
import type { Note } from "#page/authoring/client";

/**
 * Whether a note opens to be read rather than written: on a phone, a keyboard
 * would cover half of what it holds.
 */
export function isToRead<Kept extends Note>(
  note: Kept,
  attachments: readonly Attachment<Kept>[],
): boolean {
  return isHandheld() && some(attachments, ({ isBlank }) => !isBlank(note));
}

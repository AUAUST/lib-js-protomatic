import { isString } from "@auaust/toolkit";

import { addReaction } from "#page/features/commenting/utils/addReaction.ts";
import { addText } from "#page/features/commenting/utils/addText.ts";
import type { PageComment, Reaction } from "#page/authoring/client";

/**
 * What a comment changes to hold a text where its author places it: on a
 * reaction, or under a name.
 */
export function addAt(
  comment: PageComment,
  place: string | Reaction,
  text: string,
): Partial<PageComment> {
  return isString(place)
    ? addText(comment, place, text)
    : addReaction(comment, place, text);
}

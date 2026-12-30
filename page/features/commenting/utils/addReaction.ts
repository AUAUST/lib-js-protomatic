import { map, some } from "@auaust/toolkit/array";

import { writeReactionName } from "#page/authoring/reactions";
import { followText } from "#page/features/commenting/utils/followText.ts";
import type { PageComment, Reaction } from "#page/authoring/client";

/**
 * What a comment changes to hold a text on a reaction, after what it
 * says there already.
 */
export function addReaction(
  { reactions }: PageComment,
  reaction: Reaction,
  text: string,
): Partial<PageComment> {
  const name = writeReactionName(reaction);

  return {
    reactions: some(reactions, (held) => writeReactionName(held) === name)
      ? map(reactions, (held) => {
          return writeReactionName(held) === name
            ? { ...held, text: followText(held.text, text) }
            : held;
        })
      : [...reactions, { ...reaction, text }],
  };
}

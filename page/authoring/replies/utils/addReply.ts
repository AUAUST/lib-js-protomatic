import { confidentTag } from "#notes/constants";
import type { Note } from "#page/authoring/client";

/**
 * What a note changes to hold one more reply, dated by the change itself.
 */
export function addReply(
  { replies }: Pick<Note, "replies">,
  text: string,
): Pick<Note, "replies"> {
  return {
    replies: [
      ...replies,
      {
        tag: confidentTag,
        text,
        changed: "",
      },
    ],
  };
}

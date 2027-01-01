import { filter, some, toSorted } from "@auaust/toolkit/array";

import { answeredUpTo, type Answers } from "#exchange";
import type { SavedNote } from "#notes";

/**
 * A comment saved over `standing`, with the replies an answer covers as they
 * were answered, its author maybe changing them in a page not told of it yet.
 */
export function keepAnswered(
  saved: SavedNote,
  standing: SavedNote,
  answers: Answers,
): SavedNote {
  const answered = answeredUpTo(standing, answers);

  const { replies = [] } = saved;

  const lost = filter(standing.replies ?? [], ({ text, changed }) => {
    return (
      answered !== null &&
      changed <= answered &&
      !some(replies, (reply) => {
        return reply.changed === changed && reply.text === text;
      })
    );
  });

  return lost.length === 0
    ? saved
    : {
        ...saved,
        replies: toSorted([...lost, ...replies], (one, other) => {
          return one.changed.localeCompare(other.changed);
        }),
      };
}

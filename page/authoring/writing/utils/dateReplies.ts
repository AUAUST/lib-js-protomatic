import { map } from "@auaust/toolkit/array";

import type { Note } from "#page/authoring/client";

/**
 * Dates the replies read without a date: as they were when their words are the
 * same, `changed` otherwise.
 */
export function dateReplies(
  replies: Note["replies"],
  former: Note["replies"],
  changed: string,
): Note["replies"] {
  return map(replies, (reply, index) => {
    const same = former[index]?.text === reply.text ? former[index] : null;

    return reply.changed === ""
      ? { ...reply, changed: same?.changed ?? changed }
      : reply;
  });
}

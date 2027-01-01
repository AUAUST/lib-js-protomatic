import { filter, find, map } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { writeTag } from "#notes";
import { confidentTag } from "#notes/constants";
import { addReply } from "#page/authoring/replies/utils/addReply.ts";
import { build } from "#page/interface/dom";
import type { Attachment } from "#page/authoring/attachments";
import type { Note, PageComment } from "#page/authoring/client";

const name = "Reply";

/**
 * Lets the author write one plain reply, fixed once answered, the others kept
 * as they are. `answeredUpTo` gives the version of a comment last answered,
 * `null` when none was.
 */
export function createReply(
  answeredUpTo: (comment: PageComment) => string | null,
): Attachment {
  const area = build("textarea", {
    name,
    rows: 1,
    autofocus: true,
  });

  const element = build("label", { hidden: true }, name, area);

  let held: Note["replies"] = [];

  let pending: Note["replies"][number] | null = null;

  return {
    element,
    style: "",
    fill(comment, field) {
      const answered = answeredUpTo(comment);

      held = comment.replies;

      pending = (
        find(held, ({ tag, changed }) => {
          return (
            writeTag(tag) === writeTag(confidentTag) &&
            (answered === null || changed > answered)
          );
        }) ?? null
      );

      area.value = pending?.text ?? "";

      element.hidden = (
        (field !== null && field !== name) || (answered === null && !pending)
      );
    },
    read: () => {
      const written = pending;

      if (trim(area.value) === "") {
        return { replies: filter(held, (reply) => reply !== written) };
      }

      return written
        ? {
            replies: map(held, (reply) => {
              return reply === written ? { ...reply, text: area.value } : reply;
            }),
          }
        : addReply({ replies: held }, area.value);
    },
    isBlank: ({ replies }) => replies.length === 0,
    summarize: () => "",
  };
}

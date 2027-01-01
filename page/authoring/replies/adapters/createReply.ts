import { filter, find } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { addReply } from "#page/authoring/replies/utils/addReply.ts";
import { build } from "#page/interface/dom";
import type { Attachment } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";

const name = "Reply";

/**
 * Lets the author write one reply, fixed once answered. `answeredUpTo` gives the
 * version of a comment last answered, `null` when none was.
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

  let fixed: PageComment["replies"] = [];

  return {
    element,
    style: "",
    fill(comment, field) {
      const answered = answeredUpTo(comment);

      fixed = filter(comment.replies, ({ changed }) => {
        return answered !== null && changed <= answered;
      });

      const pending = find(comment.replies, (reply) => {
        return answered === null || reply.changed > answered;
      });

      area.value = pending?.text ?? "";

      element.hidden = (
        (field !== null && field !== name) || (answered === null && !pending)
      );
    },
    read: () => {
      return trim(area.value) === ""
        ? { replies: fixed }
        : addReply({ replies: fixed }, area.value);
    },
    isBlank: ({ replies }) => replies.length === 0,
    summarize: () => "",
  };
}

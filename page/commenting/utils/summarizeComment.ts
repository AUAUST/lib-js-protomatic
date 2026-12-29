import { filter, join, map } from "@auaust/toolkit/array";

import type { Attachment } from "#page/attachments";
import type { PageComment } from "#page/client";

export function summarizeComment(
  attachments: readonly Attachment[],
  comment: PageComment,
): string {
  return join(
    filter(
      map(attachments, (attachment) => {
        return attachment.summarize(comment);
      }),
      (summary) => {
        return summary !== "";
      },
    ),
    " — ",
  );
}

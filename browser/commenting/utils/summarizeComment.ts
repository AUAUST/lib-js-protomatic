import type { Attachment } from "../../attachments/index.ts";
import type { PageComment } from "../../client/index.ts";

export function summarizeComment(
  attachments: readonly Attachment<PageComment>[],
  comment: PageComment,
): string {
  return attachments
    .map((attachment) => attachment.summarize(comment))
    .filter((summary) => summary !== "")
    .join(" — ");
}

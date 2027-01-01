import { shorten } from "#reporting/checks/utils/shorten.ts";
import type { CommentedElement } from "#reporting/checks/types";

const longest = 80;

export function writeUnmeasured(
  id: string,
  comments: Readonly<Record<string, CommentedElement>>,
  reason: string,
): string {
  return `- ${id} ${shorten(comments[id]?.name ?? "", longest)}: not measured, ${reason}`;
}

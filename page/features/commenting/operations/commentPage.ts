import type { PageComment } from "#page/authoring/client";
import type { Writer } from "#page/authoring/writing";
import type { Bar } from "#page/features/bar";
import type { CommentOpening, Draft } from "#page/features/commenting/apis";

/**
 * Comments on the whole page, with the text its author wrote before.
 */
export function commentPage(
  bar: Bar,
  writer: Writer<PageComment>,
  opening: CommentOpening,
  draft: Draft,
): void {
  bar.forgetOutcome();
  writer.close();
  opening.openPage(draft.text());
  draft.clear();
}

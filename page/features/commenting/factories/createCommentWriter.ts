import { readComment } from "#notes";
import { nameOf, type PageComment } from "#page/authoring/client";
import type { Attachment } from "#page/authoring/attachments";
import type { CommentBook } from "#page/authoring/comments";
import type { Writer, Writing } from "#page/authoring/writing";
import type { Bar } from "#page/features/bar";
import type { PageKeeper } from "#page/features/commenting/apis";

interface CommentWriterOptions {
  book: CommentBook<PageComment>;
  attachments: readonly Attachment[];
  /**
   * What a comment is on, `null` when it does not show.
   */
  elementOf(id: string): Element | null;
  bar: Bar;
  keeper: PageKeeper;
}

export function createCommentWriter(
  writing: Writing,
  { bar, keeper, ...options }: CommentWriterOptions,
): Writer<PageComment> {
  return writing.createWriter<PageComment>({
    ...options,
    key: "protomatic:open",
    read: readComment,
    titleOf: nameOf,
    labelOf: (comment) => `Comment on ${nameOf(comment)}`,
    refusal: "Not saved, kept in this page: the server did not take it.",
    isHere: ({ page }) => page === location.pathname,
    onWrite(id) {
      bar.forgetOutcome();
      keeper.keep(id);
    },
  });
}

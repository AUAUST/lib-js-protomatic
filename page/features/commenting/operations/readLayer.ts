import { nameOf, type PageComment } from "#page/authoring/client";
import { readName } from "#page/reading/elements";
import type { CommentBook } from "#page/authoring/comments";
import type { Writer } from "#page/authoring/writing";
import type {
  Commenting,
  CommentPicking,
} from "#page/features/commenting/apis";
import type { CommentList } from "#page/features/list";

/**
 * What the layer shows of commenting now.
 */
export function readLayer(
  picking: CommentPicking,
  writer: Writer<PageComment>,
  list: CommentList,
  book: CommentBook<PageComment>,
): ReturnType<Commenting["readLayer"]> {
  const selected = picking.selected();

  const opened = writer.submission(writer.opened() ?? "");

  return {
    isPicking: picking.isPicking(),
    selected: selected && readName(selected),
    commented: opened && nameOf(opened.comment),
    isListOpen: list.isOpen(),
    isServerUnreachable: book.failure() !== null,
  };
}

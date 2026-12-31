import type { Note } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type { Editor } from "#page/authoring/editor";
import type { Holding, ShownVersion } from "#page/authoring/writing/apis";

/**
 * `onCatchUp` is told once the panel shows what the book holds.
 */
export function createShownVersion<Kept extends Note>(
  book: CommentBook<Kept>,
  holding: Holding<Kept>,
  editor: Editor<Kept>,
  onCatchUp: () => void,
): ShownVersion {
  let shown = "";

  function catchUp(): void {
    const id = editor.opened();

    const known = id === null ? null : book.submission(id);

    if (!known || known.comment.changed < shown) {
      return;
    }

    const isNewer = known.comment.changed > shown;

    if (isNewer) {
      shown = known.comment.changed;
      editor.amend(known.comment);
    }

    if (!(isNewer || holding.started())) {
      return;
    }

    holding.drop(known.comment.id);
    onCatchUp();
  }

  return {
    show(changed) {
      shown = changed;
    },
    catchUp,
  };
}

import type { PageComment } from "../../client/index.ts";
import { isShown } from "../../elements/index.ts";
import { createMarks } from "../../marks/index.ts";
import type {
  CommentPlaces,
  CommentPlacesOptions,
} from "../apis/CommentPlaces.ts";

export function createCommentPlaces(
  root: ShadowRoot,
  { book, tracker, onOpen, onChange }: CommentPlacesOptions,
): CommentPlaces {
  const marks = createMarks(root, { onOpen, onChange });

  function elementOf(id: string): Element | null {
    const element = tracker.elementOf(id);

    return element && isShown(element) ? element : null;
  }

  function recordOf(id: string): PageComment["element"] {
    const comment = book.submission(id)?.comment;

    return comment?.page === location.pathname ? comment.element : null;
  }

  function isAway({ id, page, element }: PageComment): boolean {
    return (
      element !== null && page === location.pathname && elementOf(id) === null
    );
  }

  function listOpen(): readonly PageComment[] {
    return book.all().filter((comment) => !book.isHandled(comment));
  }

  function refresh(started: PageComment | null): void {
    const comments = book.all();

    tracker.refresh(
      started && !comments.some(({ id }) => id === started.id)
        ? [...comments, started]
        : comments,
    );

    marks.show(
      listOpen().flatMap((comment) => {
        const element = tracker.elementOf(comment.id);

        return element ? [{ comment, element }] : [];
      }),
    );
  }

  return {
    elementOf,
    recordOf,
    isAway,
    listOpen,
    refresh,
  };
}

import { filter, flatMap, some } from "@auaust/toolkit/array";

import { createMarks } from "#page/features/marks";
import { isShown } from "#page/reading/elements";
import type { PageComment } from "#page/authoring/client";
import type { CommentPlaces } from "#page/features/commenting/apis";
import type { CommentPlacesOptions } from "#page/features/commenting/types";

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

    return comment && tracker.standingOf(comment) === "here"
      ? comment.element
      : null;
  }

  function isAway(comment: PageComment): boolean {
    return (
      comment.element !== null &&
      tracker.standingOf(comment) === "here" &&
      elementOf(comment.id) === null
    );
  }

  function listOpen(): readonly PageComment[] {
    return filter(book.all(), (comment) => !book.isDone(comment));
  }

  function refresh(started: PageComment | null, isPageChanged = false): void {
    const comments = book.all();

    tracker.refresh(
      started && !some(comments, ({ id }) => id === started.id)
        ? [...comments, started]
        : comments,
      isPageChanged,
    );

    marks.show(
      flatMap(listOpen(), (comment) => {
        const element = tracker.elementOf(comment.id);

        return element
          ? [
              {
                comment,
                element,
                answer: book.answerTo(comment),
              },
            ]
          : [];
      }),
    );
  }

  return {
    elementOf,
    recordOf,
    standingOf: tracker.standingOf,
    isAway,
    listOpen,
    refresh,
  };
}

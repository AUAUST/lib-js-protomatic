import { readLeftOpen } from "#page/authoring/writing/operations/readLeftOpen.ts";
import type { Note, Submission } from "#page/authoring/client";
import type { CommentBook } from "#page/authoring/comments";
import type { Holding } from "#page/authoring/writing/apis";
import type { LeftOpen } from "#page/authoring/writing/types";

export function createHolding<Kept extends Note>(
  book: CommentBook<Kept>,
  key: string,
  isHere: (comment: Kept) => boolean,
): Holding<Kept> {
  let started: Submission<Kept> | null = null;

  /**
   * What a reload left open, the book not knowing it until the server is read.
   */
  let left: LeftOpen<Kept> | null = null;

  function forget(): void {
    started = null;
    left = null;
    sessionStorage.removeItem(key);
  }

  function isWritten(id: string): boolean {
    return (
      book.submission(id) !== null ||
      (left?.submission.comment.id === id && left.isWritten)
    );
  }

  function submission(id: string): Submission<Kept> | null {
    const kept = book.submission(id);

    const own = started?.comment.id === id ? started : null;

    return own && (!kept || kept.comment.changed < own.comment.changed)
      ? own
      : kept;
  }

  function keep(id: string, panel: LeftOpen<Kept>["panel"]): void {
    const open = submission(id);

    if (!open) {
      return;
    }

    const leaving: LeftOpen<Kept> = {
      submission: open,
      isWritten: isWritten(id),
      panel,
    };

    try {
      sessionStorage.setItem(key, JSON.stringify(leaving));
    } catch (error) {
      console.error("The panel open closes if the page reloads now", error);
    }
  }

  function drop(id: string): void {
    if (started?.comment.id === id) {
      started = null;
    }
  }

  function restore(): string | null {
    const found = readLeftOpen<Kept>(key);

    if (!found || !isHere(found.submission.comment)) {
      return null;
    }

    left = found;
    started = found.submission;

    return found.submission.comment.id;
  }

  function leave(opened: string | null): void {
    if (started?.comment.id !== opened) {
      started = null;
    }
  }

  return {
    started: () => started,
    start(starting) {
      started = starting;
    },
    drop,
    leave,
    submission,
    isWritten,
    panelOf: (id) => {
      return left?.submission.comment.id === id ? left.panel : null;
    },
    keep,
    forget,
    restore,
  };
}

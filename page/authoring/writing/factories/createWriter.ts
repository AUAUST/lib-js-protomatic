import { every } from "@auaust/toolkit/array";

import { createEditor } from "#page/authoring/editor";
import { describeAnswerIn } from "#page/authoring/writing/utils/describeAnswerIn.ts";
import { describeSaving } from "#page/authoring/writing/utils/describeSaving.ts";
import type { Note, Submission } from "#page/authoring/client";
import type { Writer } from "#page/authoring/writing/apis";
import type { WriterOptions } from "#page/authoring/writing/types";
import type { LayerHost } from "#page/reading/host";

export function createWriter<Kept extends Note>(
  host: LayerHost,
  {
    book,
    key,
    attachments,
    titleOf,
    labelOf,
    refusal,
    elementOf,
    isHere,
    onWrite,
  }: WriterOptions<Kept>,
  makeRoom: () => void,
): Writer<Kept> {
  let started: Submission<Kept> | null = null;

  const editor = createEditor(host, {
    attachments,
    elementOf,
    titleOf,
    labelOf,
    onWrite: (id, attached) => void write(id, attached, true),
    onClose(id) {
      const kept = book.submission(id);

      forget();

      if (!kept) {
        return;
      }

      if (every(attachments, ({ isBlank }) => isBlank(kept.comment))) {
        book.remove(id);
      } else if (kept.comment.draft) {
        book.write({
          ...kept,
          comment: { ...kept.comment, draft: false },
        });
      }
    },
    onRemove(id) {
      const isKept = book.submission(id) !== null;

      forget();

      if (isKept) {
        book.remove(id);
      }
    },
  });

  function forget(): void {
    started = null;
    sessionStorage.removeItem(key);
  }

  function submission(id: string): Submission<Kept> | null {
    return book.submission(id) ?? (started?.comment.id === id ? started : null);
  }

  function write(id: string, change: Partial<Kept>, draft = false): void {
    onWrite?.(id);

    const written = submission(id);

    if (written) {
      book.write({
        ...written,
        comment: {
          ...written.comment,
          ...change,
          draft,
          changed: new Date().toISOString(),
        },
      });
    }
  }

  function openLater(id: string): void {
    sessionStorage.setItem(key, id);
  }

  function open(id: string, field?: string): void {
    makeRoom();

    const opening = submission(id);

    if (!opening) {
      return;
    }

    editor.open(opening.comment, field);
    editor.showAnswer(describeAnswerIn(book, id));
    openLater(id);
  }

  function start(starting: Submission<Kept>): void {
    editor.close();
    started = starting;
  }

  function drop(): void {
    if (started?.comment.id !== editor.opened()) {
      started = null;
    }
  }

  function complete(completed: Submission<Kept>): void {
    if (book.submission(completed.comment.id)) {
      book.write(completed);
    } else {
      started = completed;
    }
  }

  function refresh(): void {
    editor.showAnswer(describeAnswerIn(book, editor.opened()));

    const saving = describeSaving(book, editor.opened(), refusal);

    if (saving !== null) {
      editor.showStatus(saving);
    }
  }

  function toReopen(): string | null {
    const id = sessionStorage.getItem(key);

    const kept = id === null ? null : book.submission(id);

    return kept && editor.opened() === null && isHere(kept.comment) ? id : null;
  }

  return {
    opened: editor.opened,
    started: () => started,
    submission,
    start,
    drop,
    open,
    write: (id, change) => void write(id, change),
    close: editor.close,
    complete,
    refresh,
    openLater,
    toReopen,
  };
}

import { createEditor } from "#page/authoring/editor";
import { createHolding } from "#page/authoring/writing/factories/createHolding.ts";
import { settleClosed } from "#page/authoring/writing/operations/settleClosed.ts";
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
  const holding = createHolding(book, key, isHere);

  const { submission, isWritten, forget } = holding;

  const editor = createEditor(host, {
    attachments,
    elementOf,
    titleOf,
    labelOf,
    onWrite: (id, attached) => void write(id, attached, true),
    onStir: remember,
    onClose(id) {
      const kept = isWritten(id) ? submission(id) : null;

      forget();

      if (kept) {
        settleClosed(book, attachments, kept);
      }
    },
    onRemove(id) {
      const isKept = isWritten(id);

      forget();

      if (isKept) {
        book.remove(id);
      }
    },
  });

  function remember(): void {
    const id = editor.opened();

    if (id !== null) {
      holding.keep(id, editor.read());
    }
  }

  function write(id: string, change: Partial<Kept>, draft = false): void {
    onWrite?.(id);

    const written = submission(id);

    if (!written) {
      return;
    }

    holding.drop(id);

    book.write({
      ...written,
      comment: {
        ...written.comment,
        ...change,
        draft,
        changed: new Date().toISOString(),
      },
    });

    remember();
  }

  function open(id: string, field?: string): void {
    makeRoom();

    const opening = submission(id);

    if (!opening) {
      return;
    }

    editor.open(opening.comment, field ?? holding.panelOf(id));
    editor.showAnswer(describeAnswerIn(book, id));
    remember();
  }

  function start(starting: Submission<Kept>): void {
    editor.close();
    holding.start(starting);
  }

  /**
   * Shows what the book learnt since the reload, unless what was left is newer.
   */
  function catchUp(): void {
    const id = editor.opened();

    const known = id === null ? null : book.submission(id);

    const started = holding.started();

    if (!started || !known || submission(known.comment.id) !== known) {
      return;
    }

    if (known.comment.changed !== started.comment.changed) {
      editor.amend(known.comment);
    }

    holding.drop(known.comment.id);
    remember();
  }

  function complete(completed: Submission<Kept>): void {
    if (book.submission(completed.comment.id)) {
      book.write(completed);
    } else {
      holding.start(completed);
    }

    remember();
  }

  function refresh(): void {
    catchUp();
    editor.showAnswer(describeAnswerIn(book, editor.opened()));

    const saving = describeSaving(book, editor.opened(), refusal);

    if (saving !== null) {
      editor.showStatus(saving);
    }
  }

  return {
    opened: editor.opened,
    started: holding.started,
    submission,
    start,
    drop: () => void holding.leave(editor.opened()),
    open,
    write: (id, change) => void write(id, change),
    close: editor.close,
    complete,
    refresh,
    openLater: (id) => void holding.keep(id, null),
    restore: () => {
      return editor.opened() === null ? holding.restore() : null;
    },
  };
}

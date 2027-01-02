import { createEditor } from "#page/authoring/editor";
import { savingText, trialText } from "#page/authoring/writing/constants";
import { createHolding } from "#page/authoring/writing/factories/createHolding.ts";
import { createShownVersion } from "#page/authoring/writing/factories/createShownVersion.ts";
import { changeSubmission } from "#page/authoring/writing/operations/changeSubmission.ts";
import { settleClosed } from "#page/authoring/writing/operations/settleClosed.ts";
import { describeSaving } from "#page/authoring/writing/utils/describeSaving.ts";
import { listSaid } from "#page/authoring/writing/utils/listSaid.ts";
import type { Composing } from "#page/authoring/attachments";
import type { Note, Submission } from "#page/authoring/client";
import type { TextStore } from "#page/authoring/keeping";
import type { Writer } from "#page/authoring/writing/apis";
import type { WriterOptions } from "#page/authoring/writing/types";
import type { LayerHost } from "#page/reading/host";

interface WritingParts {
  tab: TextStore;
  makeRoom(): void;
  onTake(id: string): void;
}

export function createWriter<Kept extends Note>(
  host: LayerHost,
  {
    attachments,
    titleOf,
    labelOf,
    elementOf,
    onWrite,
    ...held
  }: WriterOptions<Kept>,
  { tab, makeRoom, onTake }: WritingParts,
): Writer<Kept> {
  const { book } = held;

  const holding = createHolding(held, tab);

  const { submission, isWritten, forget } = holding;

  const editor = createEditor(host, {
    attachments,
    elementOf,
    titleOf,
    labelOf,
    lossOf(id) {
      const written = submission(id);

      return written ? book.describeLoss(written.comment) : "";
    },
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

  const version = createShownVersion(book, holding, editor, remember);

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

    const changed = changeSubmission(written, { ...change, draft });

    if (draft) {
      version.show(changed.comment);
    }

    holding.drop(id);
    book.write(changed);
    remember();
  }

  function open(id: string, composing?: Composing): void {
    makeRoom();
    onTake(id);
    book.takeOver(id);

    const opening = submission(id);

    if (!opening) {
      return;
    }

    version.show(opening.comment);
    editor.open(opening.comment, composing ?? holding.panelOf(id));
    editor.showStatus(book.isTrial ? trialText : savingText);
    editor.showExchange(listSaid(book, editor.opened(), attachments));
    remember();
  }

  function start(starting: Submission<Kept>): void {
    editor.close();
    holding.start(starting);
  }

  function release(id: string): void {
    if (editor.opened() !== id) {
      return;
    }

    editor.leave();
    forget();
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
    version.catchUp();
    editor.showExchange(listSaid(book, editor.opened(), attachments));

    const saving = describeSaving(book, editor.opened());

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
    write(id, change) {
      onTake(id);
      write(id, change);
    },
    close: editor.close,
    release,
    complete,
    refresh,
    openLater: (id) => void holding.keep(id, null),
    restore: () => {
      return editor.opened() === null ? holding.restore() : null;
    },
  };
}

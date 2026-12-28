import type { Note, Submission } from "../../client/index.ts";
import { createEditor } from "../../editor/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Writer, WriterOptions } from "../apis/Writer.ts";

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
    onWrite: (id, attached) => write(id, attached, true),
    onClose(id) {
      const kept = book.submission(id);

      forget();

      if (!kept) {
        return;
      }

      if (attachments.every(({ isBlank }) => isBlank(kept.comment))) {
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
    const opening = submission(id);

    if (opening) {
      makeRoom();
      editor.open(opening.comment, field);
      openLater(id);
    }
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
    const failure = book.failure();

    if (failure !== null) {
      editor.showStatus(
        failure === "refused"
          ? refusal
          : "Not saved, kept in this page. Is the server running?",
      );
    } else if (book.isBehind()) {
      editor.showStatus("Saving…");
    } else if (book.submission(editor.opened() ?? "")) {
      editor.showStatus("Saved");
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
    write: (id, change) => write(id, change),
    close: editor.close,
    complete,
    refresh,
    openLater,
    toReopen,
  };
}

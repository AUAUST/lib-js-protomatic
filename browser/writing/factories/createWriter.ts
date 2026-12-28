import type { Submission } from "../../client/index.ts";
import { createEditor } from "../../editor/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Writer, WriterOptions } from "../apis/Writer.ts";

export function createWriter(
  host: LayerHost,
  { book, key, attachments, titleOf, elementOf, onWrite }: WriterOptions,
): Writer {
  let started: Submission | null = null;

  const editor = createEditor(host, {
    attachments,
    elementOf,
    titleOf,
    onWrite(id, attached) {
      onWrite?.(id);

      const written = submission(id);

      if (written) {
        book.write({
          ...written,
          comment: {
            ...written.comment,
            ...attached,
            draft: true,
            changed: new Date().toISOString(),
          },
        });
      }
    },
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

  function submission(id: string): Submission | null {
    return book.submission(id) ?? (started?.comment.id === id ? started : null);
  }

  function openLater(id: string): void {
    sessionStorage.setItem(key, id);
  }

  function open(id: string): void {
    const opening = submission(id);

    if (opening) {
      editor.open(opening.comment);
      openLater(id);
    }
  }

  function start(starting: Submission): void {
    editor.close();
    started = starting;
    open(starting.comment.id);
  }

  function complete(completed: Submission): void {
    if (book.submission(completed.comment.id)) {
      book.write(completed);
    } else {
      started = completed;
    }
  }

  function refresh(): void {
    if (book.hasFailed()) {
      editor.showStatus("Not saved, kept in this page. Is the server running?");
    } else if (book.isBehind()) {
      editor.showStatus("Saving…");
    } else if (book.submission(editor.opened() ?? "")) {
      editor.showStatus("Saved");
    }
  }

  function toReopen(): string | null {
    const id = sessionStorage.getItem(key);

    return id !== null &&
      editor.opened() === null &&
      book.submission(id)?.comment.page === location.pathname
      ? id
      : null;
  }

  return {
    opened: editor.opened,
    started: () => started,
    submission,
    start,
    open,
    close: editor.close,
    complete,
    refresh,
    openLater,
    toReopen,
  };
}

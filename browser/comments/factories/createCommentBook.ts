import type {
  CommentClient,
  PageComment,
  Saved,
  Submission,
} from "../../client/index.ts";
import type { CommentBook } from "../apis/CommentBook.ts";
import { createUnsaved } from "./createUnsaved.ts";

const pause = 500;

export function createCommentBook(
  client: CommentClient,
  address: string,
  onChange: () => void,
): CommentBook {
  const unsaved = createUnsaved(address);

  let saved: readonly Submission[] = [];

  let handled: Saved["handled"] = {};

  let queue: Promise<void> = Promise.resolve();

  let timer = 0;

  let failed = false;

  function submissions(): readonly Submission[] {
    const pending = unsaved.all();

    return [
      ...saved.filter(({ comment }) => !pending.has(comment.id)),
      ...[...pending.values()].filter((entry) => entry !== null),
    ].toSorted((a, b) => a.comment.written.localeCompare(b.comment.written));
  }

  function all(): readonly PageComment[] {
    return submissions().map(({ comment }) => comment);
  }

  function isHandled({ id, changed }: PageComment): boolean {
    return handled[id] === changed;
  }

  function submission(id: string): Submission | null {
    return submissions().find(({ comment }) => comment.id === id) ?? null;
  }

  async function saveAll(): Promise<void> {
    for (const [id, entry] of unsaved.all()) {
      if (entry) {
        await client.save(entry);
      } else {
        await client.remove(id);
      }

      saved = [
        ...saved.filter(({ comment }) => comment.id !== id),
        ...(entry ? [entry] : []),
      ];

      unsaved.settle(id, entry);
    }
  }

  function enqueue(run: () => Promise<void>): Promise<void> {
    const done = queue
      .then(run)
      .then(
        () => {
          failed = false;
        },
        (error: unknown) => {
          failed = true;

          throw error;
        },
      )
      .finally(onChange);

    queue = done.catch(() => {});

    return done;
  }

  function flush(): Promise<void> {
    clearTimeout(timer);

    return enqueue(saveAll);
  }

  function flushQuietly(): void {
    flush().catch((error: unknown) => {
      console.error("Comments are kept in this page until saved", error);
    });
  }

  function keep(id: string, entry: Submission | null): void {
    unsaved.keep(id, entry);
    clearTimeout(timer);
    timer = window.setTimeout(flushQuietly, pause);
    onChange();
  }

  function refresh(): Promise<void> {
    return enqueue(async () => {
      await saveAll();

      const read = await client.read();

      saved = read.submissions;
      handled = read.handled;
    });
  }

  async function send(): Promise<void> {
    await flush();

    await client.send();
  }

  window.addEventListener("pagehide", () => {
    if (unsaved.all().size > 0) {
      flushQuietly();
    }
  });

  return {
    all,
    isHandled,
    submission,
    isBehind: () => unsaved.all().size > 0,
    hasFailed: () => failed,
    refresh,
    write: (entry) => keep(entry.comment.id, entry),
    remove: (id) => keep(id, null),
    send,
  };
}

import {
  isUnanswered,
  type Note,
  type NoteClient,
  type Saved,
  type Submission,
} from "../../client/index.ts";
import type { SavedNote } from "../../../contract/notes/index.ts";
import type { CommentBook } from "../apis/CommentBook.ts";
import { createUnsaved } from "./createUnsaved.ts";

const pause = 500;

export function createCommentBook<Kept extends Note>(
  client: NoteClient<Kept>,
  readNote: (saved: SavedNote) => Kept,
  address: string,
  onChange: () => void,
): CommentBook<Kept> {
  const unsaved = createUnsaved(address, readNote);

  let saved: readonly Submission<Kept>[] = [];

  let handled: Saved<Kept>["handled"] = {};

  let sent: Saved<Kept>["sent"] = {};

  let tags: Saved<Kept>["tags"] = [];

  let queue: Promise<void> = Promise.resolve();

  let timer = 0;

  let failure: ReturnType<CommentBook<Kept>["failure"]> = null;

  function submissions(): readonly Submission<Kept>[] {
    const pending = unsaved.all();

    return [
      ...saved.filter(({ comment }) => !pending.has(comment.id)),
      ...[...pending.values()].filter((entry) => entry !== null),
    ].toSorted((a, b) => a.comment.written.localeCompare(b.comment.written));
  }

  function all(): readonly Kept[] {
    return submissions().map(({ comment }) => comment);
  }

  function isHandled({ id, changed }: Kept): boolean {
    return handled[id] === changed;
  }

  function isWaiting(comment: Kept): boolean {
    return !isHandled(comment) && sent[comment.id] !== comment.changed;
  }

  function submission(id: string): Submission<Kept> | null {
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
          failure = null;
        },
        (error: unknown) => {
          failure = isUnanswered(error) ? "unanswered" : "refused";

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
      console.error("What is written is kept in this page until saved", error);
    });
  }

  function keep(id: string, entry: Submission<Kept> | null): void {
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
      sent = read.sent;
      tags = read.tags;
    });
  }

  window.addEventListener("pagehide", () => {
    if (unsaved.all().size > 0) {
      flushQuietly();
    }
  });

  return {
    all,
    isHandled,
    isWaiting,
    submission,
    tags: () => tags,
    isBehind: () => unsaved.all().size > 0,
    unsaved: () => {
      return all().filter(({ id }) => unsaved.all().has(id));
    },
    failure: () => failure,
    refresh,
    write: (entry) => keep(entry.comment.id, entry),
    remove: (id) => keep(id, null),
    flush,
  };
}

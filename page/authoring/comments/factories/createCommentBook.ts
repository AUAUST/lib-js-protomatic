import { filter, find, map, toSorted } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { answerTo, type Answer } from "#exchange";
import {
  isUnanswered,
  type Note,
  type NoteClient,
  type Saved,
  type Submission,
} from "#page/authoring/client";
import { createUnsaved } from "#page/authoring/comments/factories/createUnsaved.ts";
import { saveEach } from "#page/authoring/comments/operations/saveEach.ts";
import { answerToldIn } from "#page/authoring/comments/utils/answerToldIn.ts";
import type { SavedNote } from "#notes";
import type { CommentBook } from "#page/authoring/comments/apis";

const pause = 500;

/**
 * `onSave` is told each time the server took a comment, or its removal.
 */
export function createCommentBook<Kept extends Note>(
  client: NoteClient<Kept>,
  readNote: (saved: SavedNote) => Kept,
  address: string,
  { onChange, onSave }: { onChange(): void; onSave?(): void },
): CommentBook<Kept> {
  const unsaved = createUnsaved(address, readNote);

  let saved: readonly Submission<Kept>[] = [];

  let answers: Saved<Kept>["answers"] = {};

  let sent: Saved<Kept>["sent"] = {};

  let tags: Saved<Kept>["tags"] = [];

  let queue: Promise<void> = toPromise(undefined);

  let timer = 0;

  let failure: ReturnType<CommentBook<Kept>["failure"]> = null;

  function submissions(): readonly Submission<Kept>[] {
    const pending = unsaved.all();

    return toSorted(
      [
        ...filter(saved, ({ comment }) => !pending.has(comment.id)),
        ...filter([...pending.values()], (entry) => entry !== null),
      ],
      (a, b) => a.comment.written.localeCompare(b.comment.written),
    );
  }

  function all(): readonly Kept[] {
    return map(submissions(), ({ comment }) => comment);
  }

  function readAnswer(comment: Kept): Answer | null {
    return answerTo(comment, answers);
  }

  function isDone(comment: Kept): boolean {
    return readAnswer(comment)?.state === "done";
  }

  function isGrowing(comment: Kept): boolean {
    const { state } = readAnswer(comment) ?? { state: "open" };

    return state === "open" || state === "taken";
  }

  function isWaiting(comment: Kept): boolean {
    return !isDone(comment) && sent[comment.id] !== comment.changed;
  }

  function submission(id: string): Submission<Kept> | null {
    return find(submissions(), ({ comment }) => comment.id === id) ?? null;
  }

  async function saveOne(
    id: string,
    entry: Submission<Kept> | null,
  ): Promise<void> {
    await (entry ? client.save(entry) : client.remove(id));

    saved = [
      ...filter(saved, ({ comment }) => comment.id !== id),
      ...(entry ? [entry] : []),
    ];

    unsaved.settle(id, entry);
    onSave?.();
  }

  function saveAll(): Promise<void> {
    return saveEach(unsaved.all(), saveOne);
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
    timer = globalThis.setTimeout(flushQuietly, pause);
    onChange();
  }

  function refresh(): Promise<void> {
    return enqueue(async () => {
      try {
        await saveAll();
      } finally {
        ({ submissions: saved, answers, sent, tags } = await client.read());
      }
    });
  }

  window.addEventListener("pagehide", () => {
    if (unsaved.all().size > 0) {
      flushQuietly();
    }
  });

  return {
    all,
    answerTo: readAnswer,
    answerToldIn: (comment) => answerToldIn(comment, answers),
    isDone,
    isGrowing,
    isWaiting,
    submission,
    tags: () => tags,
    isBehind: () => unsaved.all().size > 0,
    unsaved: () => {
      return filter(all(), ({ id }) => unsaved.all().has(id));
    },
    failure: () => failure,
    refresh,
    write: (entry) => void keep(entry.comment.id, entry),
    remove: (id) => void keep(id, null),
    flush,
  };
}

import { filter, map } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { answerTo, readJudgement, readJudging, type Answer } from "#exchange";
import {
  isUnanswered,
  type Note,
  type NoteClient,
  type Saved,
} from "#page/authoring/client";
import { createUnsaved } from "#page/authoring/comments/factories/createUnsaved.ts";
import { createVersions } from "#page/authoring/comments/factories/createVersions.ts";
import { readNextChange } from "#page/authoring/comments/operations/readNextChange.ts";
import { saveEach } from "#page/authoring/comments/operations/saveEach.ts";
import { answeredUpTo } from "#page/authoring/comments/utils/answeredUpTo.ts";
import { describeExchange } from "#page/authoring/comments/utils/describeExchange.ts";
import { describeLastSaid } from "#page/authoring/comments/utils/describeLastSaid.ts";
import type { SavedNote } from "#notes";
import type { CommentBook } from "#page/authoring/comments/apis";
import type { UnsavedEntry } from "#page/authoring/comments/types";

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

  const versions = createVersions(unsaved);

  const { submission, submissions } = versions;

  let answers: Saved<Kept>["answers"] = {};

  let sent: Saved<Kept>["sent"] = {};

  let tags: Saved<Kept>["tags"] = [];

  let queue: Promise<void> = toPromise(undefined);

  let timer = 0;

  let failure: ReturnType<CommentBook<Kept>["failure"]> = null;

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

  async function saveOne(id: string, entry: UnsavedEntry<Kept>): Promise<void> {
    await ("comment" in entry ? client.save(entry) : client.remove(id, entry));

    versions.confirm(id, entry);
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

  function keep(id: string, entry: UnsavedEntry<Kept>): void {
    unsaved.keep(id, entry);
    clearTimeout(timer);
    timer = globalThis.setTimeout(flushQuietly, pause);
    onChange();
  }

  function takeOver(id: string): void {
    const newer = versions.newerElsewhere(id);

    if (newer) {
      keep(id, newer);
    }
  }

  function remove(id: string): void {
    keep(id, {
      changed: readNextChange(submission(id)?.comment.changed ?? ""),
    });
  }

  function refresh(): Promise<void> {
    return enqueue(async () => {
      try {
        await saveAll();
      } finally {
        const read = await client.read();

        versions.replace(read.submissions);

        ({ answers, sent, tags } = read);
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
    answeredUpTo: (comment) => answeredUpTo(comment, answers),
    describeExchange: (comment) => describeExchange(comment, answers),
    describeLastSaid: (comment) => describeLastSaid(comment, answers),
    isDone,
    judgement: (comment) => readJudgement(comment, answers),
    judging: (comment) => readJudging(comment, answers),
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
    takeOver,
    write: (entry) => void keep(entry.comment.id, entry),
    remove,
    flush,
  };
}

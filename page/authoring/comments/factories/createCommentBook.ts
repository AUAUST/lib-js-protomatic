import { filter, map } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import {
  answeredUpTo,
  answerTo,
  readExchange,
  readJudgement,
  readJudging,
  type Answer,
} from "#exchange";
import {
  readFailure,
  type Note,
  type NoteClient,
  type Saved,
} from "#page/authoring/client";
import { createUnsaved } from "#page/authoring/comments/factories/createUnsaved.ts";
import { createVersions } from "#page/authoring/comments/factories/createVersions.ts";
import { readNextChange } from "#page/authoring/comments/operations/readNextChange.ts";
import { saveEach } from "#page/authoring/comments/operations/saveEach.ts";
import { describeExchange } from "#page/authoring/comments/utils/describeExchange.ts";
import { describeLastSaid } from "#page/authoring/comments/utils/describeLastSaid.ts";
import { describeLoss } from "#page/authoring/comments/utils/describeLoss.ts";
import { isWaiting } from "#page/authoring/comments/utils/isWaiting.ts";
import type { SavedNote } from "#notes";
import type { CommentBook } from "#page/authoring/comments/apis";
import type { UnsavedEntry } from "#page/authoring/comments/types";
import type { Keeping } from "#page/authoring/keeping";

const pause = 500;

/**
 * `onSave` is told each time the server took a comment, or its removal.
 */
export function createCommentBook<Kept extends Note>(
  client: NoteClient<Kept>,
  readNote: (saved: SavedNote) => Kept,
  { address, keeping }: { address: string; keeping: Keeping },
  { onChange, onSave }: { onChange(): void; onSave?(): void },
): CommentBook<Kept> {
  const unsaved = createUnsaved(address, readNote, keeping.browser);

  const versions = createVersions(unsaved);

  const { submission, submissions } = versions;

  let progress: Omit<Saved<Kept>, "submissions"> = {
    answers: {},
    sent: {},
    told: {},
    tags: [],
  };

  let queue: Promise<void> = toPromise(undefined);

  let timer = 0;

  let failure: ReturnType<CommentBook<Kept>["failure"]> = null;

  function all(): readonly Kept[] {
    return map(submissions(), ({ comment }) => comment);
  }

  function readAnswer(comment: Kept): Answer | null {
    return answerTo(comment, progress.answers);
  }

  function isDone(comment: Kept): boolean {
    return readAnswer(comment)?.state === "done";
  }

  function isGrowing(comment: Kept): boolean {
    const { state } = readAnswer(comment) ?? { state: "open" };

    return state === "open" || state === "taken";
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
          failure = readFailure(error);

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
        const { submissions: saved, ...read } = await client.read();

        versions.replace(saved);

        progress = read;
      }
    });
  }

  window.addEventListener("pagehide", () => {
    if (unsaved.all().size > 0) {
      flushQuietly();
    }
  });

  return {
    isTrial: keeping.isTrial,
    all,
    answerTo: readAnswer,
    answeredUpTo: (comment) => answeredUpTo(comment, progress.answers),
    describeExchange: (comment) => describeExchange(comment, progress.answers),
    readExchange: (comment) => readExchange(comment, progress.answers),
    describeLastSaid: (comment) => describeLastSaid(comment, progress.answers),
    describeLoss: (comment) => describeLoss(comment, progress.answers),
    isDone,
    judgement: (comment) => readJudgement(comment, progress.answers),
    judging: (comment) => readJudging(comment, progress.answers),
    isGrowing,
    isWaiting: (comment) => isWaiting(comment, progress),
    submission,
    tags: () => progress.tags,
    isBehind: () => unsaved.all().size > 0,
    isStored: unsaved.isStored,
    unsaved: () => filter(all(), ({ id }) => unsaved.all().has(id)),
    failure: () => failure,
    refresh,
    takeOver,
    write: (entry) => void keep(entry.comment.id, entry),
    remove,
    flush,
  };
}

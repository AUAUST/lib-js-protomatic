import { unwatchFile, watchFile } from "node:fs";
import { join } from "node:path";

import { filter, flatMap, includes, map, some } from "@auaust/toolkit/array";
import { awaitAll, toPromise } from "@auaust/toolkit/async";
import { fromEntries } from "@auaust/toolkit/object";

import { createJsonFolder } from "#foundation/files";
import { createPassedOnLog } from "#records/comments/factories/createPassedOnLog.ts";
import { ignoreMachineFiles } from "#records/comments/operations/ignoreMachineFiles.ts";
import { lastTold } from "#records/comments/utils/lastTold.ts";
import { marksOf } from "#records/comments/utils/marksOf.ts";
import { readFormerAnswers } from "#records/comments/utils/readFormerAnswers.ts";
import { settleSent } from "#records/comments/utils/settleSent.ts";
import type { Answer, Answers } from "#exchange";
import type { NoteFile, SavedEntry, SavedSubmission } from "#notes";
import type { SourceScope } from "#project/sources";
import type { CommentStore } from "#records/comments/apis";
import type { FormerAnswers, Reported, Sent } from "#records/comments/types";

const answersFile = "answers.json";

/**
 * How often, in milliseconds, a file is looked at for an answer, which a page
 * shows within a second.
 */
const interval = 200;

function replace<Entry extends SavedEntry>(
  entries: readonly Entry[],
  entry: Entry,
): readonly Entry[] {
  return some(entries, ({ id }) => id === entry.id)
    ? map(entries, (kept) => {
        return kept.id === entry.id ? entry : kept;
      })
    : [...entries, entry];
}

function prune({ sessions, visits, comments }: NoteFile): NoteFile {
  const visited = filter(visits, ({ id }) => {
    return some(comments, ({ visit }) => visit === id);
  });

  return {
    sessions: filter(sessions, ({ id }) => {
      return some(visited, ({ session }) => session === id);
    }),
    visits: visited,
    comments,
  };
}

export function createCommentStore(folder: string): CommentStore {
  let queue: Promise<unknown> = toPromise(undefined);

  const { read: readEntry, write: writeEntry } = createJsonFolder(folder);

  const passedOnLog = createPassedOnLog(folder);

  async function write(name: string, value: unknown): Promise<void> {
    await ignoreMachineFiles(folder);

    await writeEntry(name, value);
  }

  async function read(): Promise<NoteFile> {
    return (
      (await readEntry<NoteFile>("comments.json")) ?? {
        sessions: [],
        visits: [],
        comments: [],
      }
    );
  }

  function readReported(): Promise<Reported | null> {
    return readEntry("reported.json");
  }

  async function readAnswers(): Promise<Answers> {
    const [former, kept] = await awaitAll([
      readEntry<FormerAnswers>("handled.json"),
      readEntry<{ comments: Answers }>(answersFile),
    ]);

    return { ...readFormerAnswers(former), ...kept?.comments };
  }

  function watchAnswers(onAnswer: () => void): () => void {
    const path = join(folder, answersFile);

    watchFile(path, { interval, persistent: false }, onAnswer);

    return () => void unwatchFile(path, onAnswer);
  }

  function enqueue<Result>(run: () => Promise<Result>): Promise<Result> {
    const done = queue.then(run);

    queue = done.catch(() => {});

    return done;
  }

  // @debt two processes answering comments at the same instant may lose one's answers, no lock being held across them
  function answer(
    ids: readonly string[],
    { state, note }: Pick<Answer, "state" | "note">,
  ): Promise<readonly string[]> {
    return enqueue(async () => {
      const [{ comments }, reported, passedOn, answers] = await awaitAll([
        read(),
        readReported(),
        passedOnLog.read(),
        readAnswers(),
      ]);

      const unknown = filter(ids, (id) => {
        return !some(comments, (comment) => comment.id === id);
      });

      if (unknown.length > 0) {
        return unknown;
      }

      const at = new Date().toISOString();

      const kept = flatMap(comments, ({ id, changed = "" }) => {
        const given = includes(ids, id)
          ? {
              state,
              note,
              at,
              changed: lastTold(id, reported, passedOn) ?? changed,
            }
          : answers[id];

        return given === undefined ? [] : [[id, given] as const];
      });

      await write(answersFile, { comments: fromEntries(kept) });

      return [];
    });
  }

  function save({ comment, visit, session }: SavedSubmission): Promise<void> {
    return enqueue(async () => {
      const file = await read();

      await write(
        "comments.json",
        prune({
          sessions: replace(file.sessions, session),
          visits: replace(file.visits, visit),
          comments: replace(file.comments, comment),
        }),
      );
    });
  }

  function remove(id: string): Promise<void> {
    return enqueue(async () => {
      const file = await read();

      const comments = filter(file.comments, (comment) => comment.id !== id);

      await write("comments.json", prune({ ...file, comments }));
    });
  }

  function send(scope: SourceScope, address: string | null): Promise<void> {
    return enqueue(async () => {
      await write("sources.json", scope);

      const { comments } = await read();

      const at = new Date().toISOString();

      const [
        reported,
        answers,
      ] = await awaitAll([readReported(), readAnswers()]);

      await write(answersFile, {
        comments: settleSent(comments, answers, reported, at),
      });

      const sent: Sent = {
        at,
        address,
        comments: marksOf(comments),
      };

      await write("sent.json", sent);
    });
  }

  return {
    read,
    save,
    remove,
    send,
    readSent: () => readEntry("sent.json"),
    readScope: () => readEntry("sources.json"),
    readReported,
    readAnswers,
    answer,
    watchAnswers,
    saveReported: (reported) => write("reported.json", reported),
  };
}

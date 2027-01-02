import {
  filter,
  find,
  flatMap,
  includes,
  map,
  some,
} from "@auaust/toolkit/array";
import { awaitAll, toPromise } from "@auaust/toolkit/async";
import { fromEntries, omit } from "@auaust/toolkit/object";

import { createJsonFolder } from "#foundation/files";
import { createPassedOnLog } from "#records/comments/factories/createPassedOnLog.ts";
import { createRemovedLog } from "#records/comments/factories/createRemovedLog.ts";
import { createScopeLog } from "#records/comments/factories/createScopeLog.ts";
import { ignoreMachineFiles } from "#records/comments/operations/ignoreMachineFiles.ts";
import { watchChanges } from "#records/comments/operations/watchChanges.ts";
import { keepAnswered } from "#records/comments/utils/keepAnswered.ts";
import { lastTold } from "#records/comments/utils/lastTold.ts";
import { listReopened } from "#records/comments/utils/listReopened.ts";
import { marksOf } from "#records/comments/utils/marksOf.ts";
import { readFormerAnswers } from "#records/comments/utils/readFormerAnswers.ts";
import { replaceAnswer } from "#records/comments/utils/replaceAnswer.ts";
import { settleSent } from "#records/comments/utils/settleSent.ts";
import type { Answer, Answers } from "#exchange";
import type {
  NoteFile,
  Removal,
  SavedEntry,
  SavedNote,
  SavedSubmission,
} from "#notes";
import type { SourceScope } from "#project/sources";
import type { CommentStore } from "#records/comments/apis";
import type {
  Answered,
  FormerAnswers,
  Reported,
  Sent,
} from "#records/comments/types";

const answersFile = "answers.json";

const reportedFile = "reported.json";

const progressFiles = [answersFile, reportedFile];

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

function put(
  { sessions, visits, comments }: NoteFile,
  { comment, visit, session }: SavedSubmission,
  answers: Answers,
): NoteFile {
  const standing = find(comments, ({ id }) => id === comment.id);

  return prune({
    sessions: replace(sessions, session),
    visits: replace(visits, visit),
    comments: replace(
      comments,
      standing ? keepAnswered(comment, standing, answers) : comment,
    ),
  });
}

function leaveOut(file: NoteFile, id: string): NoteFile {
  return prune({
    ...file,
    comments: filter(file.comments, (comment) => comment.id !== id),
  });
}

/**
 * The answers of comments once `give` replaces some, those of no comment left out.
 */
function replaceEach(
  comments: readonly SavedNote[],
  answers: Answers,
  give: (comment: SavedNote) => Answer | null,
): Answers {
  return fromEntries(
    flatMap(comments, (comment) => {
      const given = give(comment) ?? answers[comment.id];

      return given === undefined ? [] : [[comment.id, given] as const];
    }),
  );
}

export function createCommentStore(folder: string): CommentStore {
  let queue: Promise<unknown> = toPromise(undefined);

  const { read: readEntry, write: writeEntry } = createJsonFolder(folder);

  const passedOnLog = createPassedOnLog(folder);

  const removedLog = createRemovedLog(folder);

  const scopeLog = createScopeLog(folder);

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
    return readEntry(reportedFile);
  }

  async function readAnswers(): Promise<Answers> {
    const [former, kept] = await awaitAll([
      readEntry<FormerAnswers>("handled.json"),
      readEntry<{ comments: Answers }>(answersFile),
    ]);

    return { ...readFormerAnswers(former), ...kept?.comments };
  }

  function enqueue<Result>(run: () => Promise<Result>): Promise<Result> {
    const done = queue.then(run);

    queue = done.catch(() => {});

    return done;
  }

  // @debt two processes answering comments at the same instant may lose one's answers, no lock being held across them
  function answer(
    ids: readonly string[],
    given: Pick<Answer, "state" | "note" | "edit" | "isForCode">,
  ): Promise<Answered> {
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
        return { unknown, reopened: [] };
      }

      const at = new Date().toISOString();

      const kept = replaceEach(comments, answers, ({ id, changed = "" }) => {
        return includes(ids, id)
          ? replaceAnswer(answers[id], {
              ...given,
              at,
              changed: lastTold(id, reported, passedOn) ?? changed,
            })
          : null;
      });

      await write(answersFile, { comments: kept });

      return { unknown, reopened: listReopened(ids, comments, kept) };
    });
  }

  function save(submission: SavedSubmission): Promise<void> {
    return enqueue(async () => {
      const [file, answers] = await awaitAll([read(), readAnswers()]);

      const { comment } = submission;

      if (await removedLog.isOutdated(comment.id, comment, file.comments)) {
        return;
      }

      await write("comments.json", put(file, submission, answers));
    });
  }

  function remove(id: string, removal: Removal): Promise<boolean> {
    return enqueue(async () => {
      const [file, answers] = await awaitAll([read(), readAnswers()]);

      if (await removedLog.isOutdated(id, removal, file.comments)) {
        return !some(file.comments, (comment) => comment.id === id);
      }

      await removedLog.add(id, removal);

      await write("comments.json", leaveOut(file, id));

      if (answers[id]) {
        await write(answersFile, { comments: omit(answers, id) });
      }

      return true;
    });
  }

  function send(scope: SourceScope, address: string | null): Promise<void> {
    return enqueue(async () => {
      await scopeLog.write(scope);

      const { comments } = await read();

      const at = new Date().toISOString();

      const [
        reported,
        answers,
      ] = await awaitAll([readReported(), readAnswers()]);

      await write(answersFile, {
        comments: settleSent(comments, answers, reported, at),
      });

      await write("sent.json", {
        at,
        address,
        comments: marksOf(comments),
      } satisfies Sent);
    });
  }

  return {
    read,
    save,
    remove,
    send,
    readSent: () => readEntry("sent.json"),
    readScope: scopeLog.read,
    followServer: (server) => enqueue(() => scopeLog.follow(server)),
    readReported,
    readAnswers,
    answer,
    watchProgress: (onProgress) => {
      return watchChanges(folder, progressFiles, onProgress);
    },
    saveReported: (reported) => write(reportedFile, reported),
  };
}

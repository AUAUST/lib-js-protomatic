import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

import { filter } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { readJudgement, readTakenBack, type Answers } from "#exchange";
import { routes } from "#exchange/constants";
import { askServer } from "#foundation/calls";
import { room } from "#foundation/printing/constants";
import {
  choicesOf,
  createCommentStore,
  isKept,
  isReported,
  listOpen,
  marksOf,
  type CommentStore,
  type Reported,
  type Sent,
} from "#records/comments";
import { printComments } from "#reporting/reports/operations/printComments.ts";
import { writeSent } from "#reporting/reports/utils/writeSent.ts";
import type { NoteFile, SavedNote } from "#notes";

const interval = 100;

interface FoundSend {
  sent: Sent;
  file: NoteFile;
  answers: Answers;
  /**
   * Those not done, and those of them to report.
   */
  open: readonly SavedNote[];
  fresh: readonly SavedNote[];
}

/**
 * The next Send holding a comment an agent must read.
 */
async function nextSend(
  store: CommentStore,
  reported: Reported | null,
): Promise<FoundSend> {
  let seen = reported?.at;

  for (;;) {
    const sent = await store.readSent();

    if (sent && sent.at !== seen) {
      const [
        file,
        answers,
      ] = await awaitAll([store.read(), store.readAnswers()]);

      const open = listOpen(file, answers, reported);

      const fresh = filter(open, (comment) => {
        return !isReported(comment, reported) && !isKept(comment, answers);
      });

      if (fresh.length > 0) {
        return {
          sent,
          file,
          answers,
          open,
          fresh,
        };
      }

      seen = sent.at;
    }

    await wait(interval);
  }
}

/**
 * Waits for a Send no report told and holding a comment an agent must read, prints
 * its report, then remembers it: a run stopped before leaves it to the next.
 */
export async function reportNextSend(folder: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const reported = await store.readReported();

  const told = reported?.choices ?? {};

  const { sent, file, answers, open, fresh } = await nextSend(store, reported);

  const scope = await store.readScope();

  await printComments({
    savedIn: folder,
    file,
    answers,
    told,
    scope,
    opening: writeSent(
      sent,
      fresh.length,
      file.comments.length - fresh.length,
      filter(fresh, (comment) => {
        return readJudgement(comment, answers) !== null;
      }).length,
      filter(fresh, (comment) => {
        return readTakenBack(comment, answers, told) !== null;
      }).length,
    ),
    comments: fresh,
    room,
  });

  const { at } = sent;

  await store.saveReported({
    at,
    comments: marksOf(file.comments),
    choices: choicesOf(file.comments, answers),
  });

  if (scope?.server) {
    await askServer(scope.server, routes.startReport, {
      body: { at, comments: marksOf(open) },
      patience: 12_000,
    }).catch((error: unknown) => {
      console.error(
        `The report above is whole. Only the page was not told that its comments are taken up: ${String(error)}`,
      );
    });
  }
}

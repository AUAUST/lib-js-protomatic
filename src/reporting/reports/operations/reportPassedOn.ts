import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

import { every, filter } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { room } from "#foundation/printing/constants";
import {
  createCommentStore,
  createPassedOnLog,
  isOfSend,
  isOutsideSends,
  isTaken,
  listPassedOn,
  listUnanswered,
  type CommentStore,
  type PassedOn,
  type Sent,
} from "#records/comments";
import { printComments } from "#reporting/reports/operations/printComments.ts";
import { writePassedOn } from "#reporting/reports/utils/writePassedOn.ts";
import type { Answers } from "#exchange";
import type { NoteFile, SavedNote } from "#notes";

const interval = 200;

/**
 * How long an agent has to take a Send, in milliseconds. Provisional: a round
 * where one taken later ended the wait early decides it.
 */
const grace = 60_000;

interface FoundPassedOn {
  file: NoteFile;
  answers: Answers;
  /**
   * The Send they came in, `null` for those of none.
   */
  sent: Sent | null;
  comments: readonly SavedNote[];
  /**
   * What the Send holds without an answer, nobody having taken it.
   */
  unanswered: readonly SavedNote[];
}

/**
 * What no run told: outside any Send at once, otherwise all a Send passed on,
 * once answered whole or not taken in time, whichever follows it. Each Send is
 * read before the comments, which are then never older than it.
 */
async function nextPassedOn(
  store: CommentStore,
  told: PassedOn | null,
): Promise<FoundPassedOn> {
  let held: Sent | null = null;

  for (;;) {
    const last = await store.readSent();

    const sent: Sent | null = held ?? last;

    const [file, answers, reported] = await awaitAll([
      store.read(),
      store.readAnswers(),
      store.readReported(),
    ]);

    const passedOn = listPassedOn(file, answers, told);

    const outside = filter(passedOn, (comment) => {
      return !isOfSend(comment, sent) && isOutsideSends(comment, answers, last);
    });

    if (outside.length > 0) {
      return {
        file,
        answers,
        sent: null,
        comments: outside,
        unanswered: [],
      };
    }

    const unanswered = listUnanswered(file, answers, sent);

    const isLate: boolean = (
      sent !== null &&
      Date.now() - Date.parse(sent.at) >= grace &&
      !every(unanswered, (comment) => isTaken(comment, answers, reported))
    );

    const isOver: boolean = unanswered.length === 0 || isLate;

    const comments = filter(passedOn, (comment) => isOfSend(comment, sent));

    if (isOver && comments.length > 0) {
      return {
        file,
        answers,
        sent,
        comments,
        unanswered,
      };
    }

    held = isOver ? null : sent;

    await wait(interval);
  }
}

/**
 * Waits for comments passed on that no run told, prints them, then remembers
 * them: a run stopped before leaves them to the next.
 */
export async function reportPassedOn(folder: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const log = createPassedOnLog(resolve(folder));

  const {
    file,
    answers,
    sent,
    comments,
    unanswered,
  } = await nextPassedOn(store, await log.read());

  await printComments({
    savedIn: folder,
    file,
    answers,
    scope: await store.readScope(),
    opening: writePassedOn(comments.length, sent, unanswered),
    comments,
    room,
  });

  await log.add(comments);
}

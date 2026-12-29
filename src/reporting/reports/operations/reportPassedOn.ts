import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

import { awaitAll } from "@auaust/toolkit/async";

import { room } from "#foundation/printing/constants";
import {
  createCommentStore,
  createPassedOnLog,
  listPassedOn,
} from "#records/comments";
import { printComments } from "#reporting/reports/operations/printComments.ts";

const interval = 200;

/**
 * Waits for a comment passed on that no run told, prints all of them, then
 * remembers them: a run stopped before leaves them to the next.
 */
export async function reportPassedOn(folder: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const log = createPassedOnLog(resolve(folder));

  const told = await log.read();

  for (;;) {
    const [file, answers] = await awaitAll([store.read(), store.readAnswers()]);

    const comments = listPassedOn(file, answers, told);

    if (comments.length > 0) {
      const count = comments.length;

      await printComments({
        savedIn: folder,
        file,
        answers,
        scope: await store.readScope(),
        opening: `Passed on: ${count} comment${count === 1 ? "" : "s"}, yours to act on.`,
        comments,
        room,
      });

      await log.add(comments, answers);

      return;
    }

    await wait(interval);
  }
}

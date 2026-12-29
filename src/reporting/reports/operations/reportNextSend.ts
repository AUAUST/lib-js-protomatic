import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

import { filter } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { routes } from "#exchange/constants";
import { askServer } from "#foundation/calls";
import { room } from "#foundation/printing/constants";
import {
  createCommentStore,
  isReported,
  listOpen,
  marksOf,
  type CommentStore,
} from "#records/comments";
import { printComments } from "#reporting/reports/operations/printComments.ts";
import { writeSent } from "#reporting/reports/utils/writeSent.ts";

const interval = 100;

async function nextSend(
  store: CommentStore,
  reported: string | undefined,
): Promise<string> {
  for (;;) {
    const sent = await store.readSent();

    if (sent && sent.at !== reported) {
      return sent.at;
    }

    await wait(interval);
  }
}

/**
 * Waits for a Send no report told, prints its report, then remembers it: a run
 * stopped before leaves it to the next.
 */
export async function reportNextSend(folder: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const reported = await store.readReported();

  const at = await nextSend(store, reported?.at);

  const [
    file,
    scope,
    answers,
  ] = await awaitAll([store.read(), store.readScope(), store.readAnswers()]);

  const open = listOpen(file, answers);

  const fresh = filter(open, (comment) => !isReported(comment, reported));

  await printComments({
    savedIn: folder,
    file,
    answers,
    scope,
    opening: writeSent(at, fresh.length, file.comments.length - fresh.length),
    comments: fresh,
    room,
  });

  await store.saveReported({ at, comments: marksOf(file.comments) });

  if (scope?.server) {
    await askServer(scope.server, routes.startReport, {
      body: { at, comments: marksOf(open) },
      patience: 6000,
    }).catch((error: unknown) => void console.error(String(error)));
  }
}

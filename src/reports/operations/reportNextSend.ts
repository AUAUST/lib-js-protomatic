import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

import { filter, map, toSorted } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { fromEntries } from "@auaust/toolkit/object";

import { askServer } from "#calls";
import { createCommentStore, type CommentStore } from "#comments";
import { locateComments } from "#reports/operations/locateComments.ts";
import { print } from "#reports/operations/print.ts";
import { readCommentEntry } from "#reports/utils/readCommentEntry.ts";
import { writeReport } from "#reports/utils/writeReport.ts";

const interval = 100;

/**
 * What an agent reads of a command at once.
 */
const room = 9000;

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
    handled,
  ] = await awaitAll([store.read(), store.readScope(), store.readHandled()]);

  const fresh = toSorted(
    filter(file.comments, ({ id, changed = "" }) => {
      return (
        reported?.comments[id] !== changed && handled.comments[id] !== changed
      );
    }),
    (one, other) => {
      return (one.written ?? "").localeCompare(other.written ?? "");
    },
  );

  const comments = await locateComments(
    map(fresh, (comment) => readCommentEntry(comment, file)),
    scope,
  );

  await print(
    writeReport(comments, {
      at,
      savedIn: folder,
      others: file.comments.length - fresh.length,
      from: process.cwd(),
      folders: scope?.folders ?? [],
      scales: scope?.scales ?? [],
      room,
    }),
  );

  await store.saveReported({
    at,
    comments: fromEntries(
      map(file.comments, ({ id, changed = "" }) => {
        return [id, changed];
      }),
    ),
  });

  if (scope?.server) {
    await askServer(scope.server, "reported", {
      method: "POST",
      body: map(fresh, ({ id }) => id),
      patience: 2000,
    }).catch((error: unknown) => void console.error(String(error)));
  }
}

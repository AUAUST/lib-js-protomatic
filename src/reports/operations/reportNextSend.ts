import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

import { askServer } from "#calls";
import { createCommentStore, type CommentStore } from "#comments";
import { locateComment } from "#reports/operations/locateComment.ts";
import { print } from "#reports/operations/print.ts";
import { readCommentEntry } from "#reports/utils/readCommentEntry.ts";
import { writeReport } from "#reports/utils/writeReport.ts";
import { createSourceFinder } from "#sources";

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
  ] = await Promise.all([store.read(), store.readScope(), store.readHandled()]);

  const fresh = file.comments
    .filter(({ id, changed = "" }) => {
      return (
        reported?.comments[id] !== changed && handled.comments[id] !== changed
      );
    })
    .toSorted((one, other) => {
      return (one.written ?? "").localeCompare(other.written ?? "");
    });

  const finder = scope && createSourceFinder(scope);

  const comments = await Promise.all(
    fresh.map((comment) => {
      return locateComment(readCommentEntry(comment, file), finder);
    }),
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
    comments: Object.fromEntries(
      file.comments.map(({ id, changed = "" }) => [id, changed]),
    ),
  });

  if (scope?.server) {
    await askServer(scope.server, "reported", {
      method: "POST",
      body: fresh.map(({ id }) => id),
      patience: 2000,
    }).catch((error: unknown) => void console.error(String(error)));
  }
}

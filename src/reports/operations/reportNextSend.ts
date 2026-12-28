import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";

import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { fromEntries } from "@auaust/toolkit/object";

import { askServer } from "#calls";
import {
  createCommentStore,
  isReported,
  listOpen,
  type CommentStore,
  type Reported,
  type SavedComment,
} from "#comments";
import { room } from "#reports/constants";
import { printComments } from "#reports/operations/printComments.ts";
import { writeSent } from "#reports/utils/writeSent.ts";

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
 * When each comment had last changed, by its id.
 */
function marksOf(comments: readonly SavedComment[]): Reported["comments"] {
  return fromEntries(
    map(comments, ({ id, changed = "" }) => {
      return [id, changed];
    }),
  );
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

  const open = listOpen(file, handled);

  const fresh = filter(open, (comment) => !isReported(comment, reported));

  await printComments({
    savedIn: folder,
    file,
    scope,
    opening: writeSent(at, fresh.length, file.comments.length - fresh.length),
    comments: fresh,
    room,
  });

  await store.saveReported({ at, comments: marksOf(file.comments) });

  if (scope?.server) {
    await askServer(scope.server, "reported", {
      method: "POST",
      body: { at, comments: marksOf(open) },
      patience: 6000,
    }).catch((error: unknown) => void console.error(String(error)));
  }
}

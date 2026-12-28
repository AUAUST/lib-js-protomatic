import { resolve } from "node:path";

import { filter } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createCommentStore, isReported, listOpen } from "#comments";
import { room } from "#reports/constants";
import { print } from "#reports/operations/print.ts";
import { printComments } from "#reports/operations/printComments.ts";

/**
 * Prints the comments still open, those no report told apart, reading nothing
 * but what is saved and changing none of it.
 */
export async function reportOpen(folder: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const [file, scope, handled, reported] = await awaitAll([
    store.read(),
    store.readScope(),
    store.readHandled(),
    store.readReported(),
  ]);

  const open = listOpen(file, handled);

  if (open.length === 0) {
    const saved = file.comments.length;

    await print(
      saved === 0
        ? `No comment is saved in ${folder}.\n`
        : `No comment is open in ${folder}: all ${saved} saved are handled.\n`,
    );

    return;
  }

  const comments = filter(open, (comment) => isReported(comment, reported));

  const pending = filter(open, (comment) => !isReported(comment, reported));

  await printComments({
    savedIn: folder,
    file,
    scope,
    opening: `Open: ${comments.length} already reported by \`wait\`, ${pending.length} not reported yet.`,
    comments,
    pending,
    room,
  });
}

import { resolve } from "node:path";

import { filter } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { print } from "#foundation/printing";
import { room } from "#foundation/printing/constants";
import {
  createCommentStore,
  isKept,
  isReported,
  listOpen,
} from "#records/comments";
import { printComments } from "#reporting/reports/operations/printComments.ts";
import type { SavedNote } from "#notes";

/**
 * Prints the comments not done, those no report told apart, reading nothing but
 * what is saved and changing none of it.
 */
export async function reportOpen(folder: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const [file, scope, answers, reported] = await awaitAll([
    store.read(),
    store.readScope(),
    store.readAnswers(),
    store.readReported(),
  ]);

  const open = listOpen(file, answers, reported);

  if (open.length === 0) {
    const saved = file.comments.length;

    await print(
      saved === 0
        ? `No comment is saved in ${folder}.\n`
        : `No comment is open in ${folder}: all ${saved} saved are done.\n`,
    );

    return;
  }

  function isPending(comment: SavedNote): boolean {
    return !isReported(comment, reported) && !isKept(comment, answers);
  }

  const comments = filter(open, (comment) => !isPending(comment));

  const pending = filter(open, isPending);

  await printComments({
    savedIn: folder,
    file,
    answers,
    told: reported?.choices ?? {},
    scope,
    opening: `Not done: ${comments.length} already reported by \`wait\` or kept for later or for the code, ${pending.length} not reported yet. Each is open unless its state says otherwise.`,
    comments,
    pending,
    room,
  });
}

import { resolve } from "node:path";

import { find } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createCommentStore } from "#records/comments";
import { printComments } from "#reporting/reports/operations/printComments.ts";
import { writeSent } from "#reporting/reports/utils/writeSent.ts";

/**
 * Prints a comment whatever its length, reading nothing but what is saved.
 *
 * @throws {Error} When the folder does not hold the comment.
 */
export async function reportStyles(folder: string, id: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const [file, scope, sent, answers] = await awaitAll([
    store.read(),
    store.readScope(),
    store.readSent(),
    store.readAnswers(),
  ]);

  const comment = find(file.comments, (saved) => saved.id === id);

  if (!comment) {
    throw new Error(`${folder} holds no comment ${id}`);
  }

  await printComments({
    savedIn: folder,
    file,
    answers,
    scope,
    opening: writeSent(sent?.at ?? "never", 1, file.comments.length - 1),
    comments: [comment],
    room: null,
  });
}

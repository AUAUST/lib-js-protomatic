import { resolve } from "node:path";

import { find } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createCommentStore } from "#comments";
import { locateComment } from "#reports/operations/locateComment.ts";
import { print } from "#reports/operations/print.ts";
import { readCommentEntry } from "#reports/utils/readCommentEntry.ts";
import { writeReport } from "#reports/utils/writeReport.ts";
import { createSourceFinder } from "#sources";

/**
 * Prints a comment whatever its length, reading nothing but what is saved.
 *
 * @throws {Error} When the folder does not hold the comment.
 */
export async function reportStyles(folder: string, id: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const [
    file,
    scope,
    sent,
  ] = await awaitAll([store.read(), store.readScope(), store.readSent()]);

  const comment = find(file.comments, (saved) => saved.id === id);

  if (!comment) {
    throw new Error(`${folder} holds no comment ${id}`);
  }

  const located = await locateComment(
    readCommentEntry(comment, file),
    scope && createSourceFinder(scope),
  );

  await print(
    writeReport([located], {
      at: sent?.at ?? "never",
      savedIn: folder,
      others: file.comments.length - 1,
      from: process.cwd(),
      folders: scope?.folders ?? [],
      scales: scope?.scales ?? [],
      room: null,
    }),
  );
}

import { resolve } from "node:path";

import { join } from "@auaust/toolkit/array";

import { createCommentStore } from "#records/comments/factories/createCommentStore.ts";

/**
 * Marks as handled the comments an agent acted on, which frees their elements.
 *
 * @throws {Error} When the folder does not hold one of them, none being marked.
 */
export async function handleComments(
  folder: string,
  ids: readonly string[],
): Promise<void> {
  const unknown = await createCommentStore(resolve(folder)).handle(ids);

  if (unknown.length > 0) {
    throw new Error(
      `${folder} holds no comment ${join(unknown, ", ")}: none was marked as handled`,
    );
  }
}

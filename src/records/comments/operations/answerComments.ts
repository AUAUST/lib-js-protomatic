import { resolve } from "node:path";

import { join } from "@auaust/toolkit/array";

import { createCommentStore } from "#records/comments/factories/createCommentStore.ts";
import type { AnswerState } from "#exchange";

interface AnswerOptions {
  state: AnswerState;
  note: string;
}

/**
 * Tells the author where comments stand.
 *
 * @throws {Error} When the folder does not hold one of them, none being answered.
 */
export async function answerComments(
  folder: string,
  ids: readonly string[],
  given: AnswerOptions,
): Promise<void> {
  const unknown = await createCommentStore(resolve(folder)).answer(ids, given);

  if (unknown.length > 0) {
    throw new Error(
      `${folder} holds no comment ${join(unknown, ", ")}: none was answered`,
    );
  }
}

import { resolve } from "node:path";

import { join } from "@auaust/toolkit/array";

import { print } from "#foundation/printing";
import { createCommentStore } from "#records/comments/factories/createCommentStore.ts";
import type { AnswerState } from "#exchange";

interface AnswerOptions {
  state: AnswerState;
  note: string;
}

/**
 * Tells the author where comments stand, then prints which were answered, and
 * which stay open as their author wrote since.
 *
 * @throws {Error} When the folder does not hold one of them, none being answered.
 */
export async function answerComments(
  folder: string,
  ids: readonly string[],
  given: AnswerOptions,
): Promise<void> {
  const {
    unknown,
    reopened,
  } = await createCommentStore(resolve(folder)).answer(ids, given);

  if (unknown.length > 0) {
    throw new Error(
      `${folder} holds no comment ${join(unknown, ", ")}: none was answered`,
    );
  }

  await print(`Answered as ${given.state}: ${join(ids, ", ")}\n`);

  if (reopened.length > 0) {
    await print(
      `Still open, their author having written since you were told them: ${join(reopened, ", ")}\n`,
    );
  }
}

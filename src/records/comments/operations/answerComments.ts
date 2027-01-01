import { resolve } from "node:path";

import { join } from "@auaust/toolkit/array";

import { print } from "#foundation/printing";
import { createCommentStore } from "#records/comments/factories/createCommentStore.ts";
import type { AnswerState } from "#exchange";

interface AnswerOptions {
  state: AnswerState;
  note: string;
  /**
   * Whether the edit is a proof, to write cleanly once kept.
   */
  proof: boolean | undefined;
}

/**
 * Tells the author where comments stand, then prints which were answered, and
 * which stay open as their author wrote since.
 *
 * @throws {Error} When the folder does not hold one of them, or a proof is not
 * done, none being answered.
 */
export async function answerComments(
  folder: string,
  ids: readonly string[],
  { state, note, proof = false }: AnswerOptions,
): Promise<void> {
  if (proof && state !== "done") {
    throw new Error("Only an edit that is done is a proof: none was answered");
  }

  const { unknown, reopened } = await createCommentStore(
    resolve(folder),
  ).answer(ids, {
    state,
    note,
    ...(state === "done" && { edit: proof ? "proof" : "whole" }),
  });

  if (unknown.length > 0) {
    throw new Error(
      `${folder} holds no comment ${join(unknown, ", ")}: none was answered`,
    );
  }

  await print(
    `Answered as ${state}${proof ? ", as a proof" : ""}: ${join(ids, ", ")}\n`,
  );

  if (reopened.length > 0) {
    await print(
      `Still open, their author having written since you were told them: ${join(reopened, ", ")}\n`,
    );
  }
}

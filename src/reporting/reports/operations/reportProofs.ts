import { resolve } from "node:path";

import { join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { answerTo, readJudgement, type Answers } from "#exchange";
import { print } from "#foundation/printing";
import { nameOf, readComment, type SavedNote } from "#notes";
import { createCommentStore, listProofs } from "#records/comments";

const due = {
  keep: "kept, to write cleanly, looking the same",
  drop: "dropped, to take out",
} as const;

function writeStanding(comment: SavedNote, answers: Answers): string {
  const choice = readJudgement(comment, answers);

  if (choice !== null) {
    return due[choice];
  }

  return answerTo(comment, answers)?.state === "done"
    ? "waiting for its author to keep or drop it"
    : "its comment open again";
}

/**
 * Prints the edits still standing as proofs, failing while there is any.
 */
export async function reportProofs(folder: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const [file, answers] = await awaitAll([store.read(), store.readAnswers()]);

  const proofs = listProofs(file, answers);

  if (proofs.length === 0) {
    return void (await print(`No proof is left in ${folder}.\n`));
  }

  const lines = map(proofs, (comment) => {
    return `- ${comment.id}, ${nameOf(readComment(comment))}: ${writeStanding(comment, answers)}`;
  });

  await print(
    `${join(["Proofs left, each marked in the code with the id of its comment:", ...lines], "\n")}\n`,
  );

  process.exitCode = 1;
}

import { readJudgement } from "#exchange";
import type { PageComment } from "#page/authoring/client";

/**
 * Tells which choice a comment holds, a dropped one once it is restored, `""`
 * when it holds none.
 */
export function describeJudgement(
  comment: PageComment,
  isDone: boolean,
): string {
  const choice = readJudgement(comment);

  if (choice === null) {
    return "";
  }

  if (choice === "keep") {
    return "Kept";
  }

  return isDone ? "Dropped, restored" : "Dropped";
}

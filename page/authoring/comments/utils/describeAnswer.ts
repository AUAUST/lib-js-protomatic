import { writeAnswer } from "#page/authoring/comments/utils/writeAnswer.ts";
import type { Answer } from "#exchange";

/**
 * Tells the author where a comment stands, `""` when it is open and no
 * more was said.
 */
export function describeAnswer(answer: Answer | null): string {
  return !answer || (answer.state === "open" && answer.note === "")
    ? ""
    : writeAnswer(answer);
}

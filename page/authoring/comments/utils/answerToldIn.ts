import { answerTo, type Answer, type Answers } from "#exchange";
import type { Note } from "#page/authoring/client";

/**
 * The answer the panel of a comment tells: the one standing or, while its author
 * writes in it, the last one given.
 */
export function answerToldIn(comment: Note, answers: Answers): Answer | null {
  const last = comment.draft ? (answers[comment.id] ?? null) : null;

  return answerTo(comment, answers) ?? last;
}

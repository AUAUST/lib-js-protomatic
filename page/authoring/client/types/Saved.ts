import type { Answers } from "#exchange";
import type { Note, Submission, Tag } from "#notes";

export interface Saved<Kept extends Note> {
  submissions: readonly Submission<Kept>[];
  /**
   * What agents answered.
   */
  answers: Answers;
  /**
   * When each comment the last Send held had last changed, by its id.
   */
  sent: Readonly<Record<string, string>>;
  /**
   * The tags of the comments sent so far, the most used first.
   */
  tags: readonly Tag[];
}

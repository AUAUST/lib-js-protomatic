import type { Answer } from "#exchange";
import type { Tag } from "#notes";
import type { Note, Submission } from "#page/authoring/client";

/**
 * One store of the server, as the page and the server have it.
 */
export interface CommentBook<Kept extends Note> {
  /**
   * Every comment of the project, unsaved ones included, in the order
   * they were written.
   */
  all(): readonly Kept[];
  /**
   * What an agent answered to a comment as it stands now, `null` when nothing.
   */
  answerTo(comment: Kept): Answer | null;
  /**
   * What the panel of a comment tells of its answer: one whose author is writing
   * in it keeps the last one given, though that opens it again.
   */
  answerToldIn(comment: Kept): Answer | null;
  /**
   * Whether a comment is closed, waiting for nobody.
   */
  isDone(comment: Kept): boolean;
  /**
   * Whether what is added on its element goes to it, rather than to a new one.
   */
  isGrowing(comment: Kept): boolean;
  /**
   * Whether the last Send lacks a comment as it stands now.
   */
  isWaiting(comment: Kept): boolean;
  /**
   * What is written under `id` with its context, `null` when nothing is: the
   * newest version, another window holding it unsaved included.
   */
  submission(id: string): Submission<Kept> | null;
  /**
   * The tags of the comments sent so far, the most used first.
   */
  tags(): readonly Tag[];
  /**
   * Whether the server lacks what is written here.
   */
  isBehind(): boolean;
  /**
   * Those written here that the server lacks.
   */
  unsaved(): readonly Kept[];
  /**
   * How the server failed when last asked, `null` when it did not.
   */
  failure(): "unanswered" | "refused" | null;
  /**
   * Reads the server's comments again, those not saved yet winning over them.
   */
  refresh(): Promise<void>;
  /**
   * Has this window save the newest version of a comment, where only
   * another one holds it.
   */
  takeOver(id: string): void;
  /**
   * Keeps a comment at once, and saves it soon after.
   */
  write(submission: Submission<Kept>): void;
  /**
   * Takes effect in the page at once, before the server confirms it.
   */
  remove(id: string): void;
  /**
   * Saves all that is not.
   */
  flush(): Promise<void>;
}

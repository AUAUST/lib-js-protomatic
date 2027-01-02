import type { Answer, ExchangeEntry, Judging } from "#exchange";
import type { Tag } from "#notes";
import type { Failure, Note, Submission } from "#page/authoring/client";

/**
 * One store of the server, as the page and the server have it.
 */
export interface CommentBook<Kept extends Note> {
  /**
   * Whether an agent tries the layer, the page alone holding what is written.
   */
  isTrial: boolean;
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
   * The version of a comment last answered, `null` when nothing was said of it.
   */
  answeredUpTo(comment: Kept): string | null;
  /**
   * What was said of a comment since its first answer, in order, each as its
   * author reads it, but what they can still change.
   */
  describeExchange(comment: Kept): readonly string[];
  /**
   * What was said of a comment since its first answer, in order.
   */
  readExchange(comment: Kept): readonly ExchangeEntry[];
  /**
   * The last thing said of a comment as its author reads it, a reply not answered
   * yet included, `""` when nothing was since it was written.
   */
  describeLastSaid(comment: Kept): string;
  /**
   * What else deleting a comment loses or leaves behind, as its author reads it,
   * `""` when nothing but its own words.
   */
  describeLoss(comment: Kept): string;
  /**
   * Whether a comment is closed, waiting for nobody.
   */
  isDone(comment: Kept): boolean;
  /**
   * Whether it is kept or dropped, `null` when neither.
   */
  judgement(comment: Kept): "keep" | "drop" | null;
  /**
   * What one an agent handled waits for, `null` when there is nothing to judge.
   */
  judging(comment: Kept): Judging | null;
  /**
   * Whether what is added on its element goes to it, rather than to a new one.
   */
  isGrowing(comment: Kept): boolean;
  /**
   * Whether the next Send has something to tell of a comment, a choice told
   * and taken back included.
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
   * Whether the browser keeps all of it once this page is closed.
   */
  isStored(): boolean;
  /**
   * Those written here that the server lacks.
   */
  unsaved(): readonly Kept[];
  /**
   * How the server failed when last asked, `null` when it did not.
   */
  failure(): Failure | null;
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

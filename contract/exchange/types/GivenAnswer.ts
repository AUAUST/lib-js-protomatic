import type { AnswerState } from "#exchange/types/AnswerState.ts";
import type { EditKind } from "#exchange/types/EditKind.ts";

/**
 * What an agent said of a comment at one moment.
 */
export interface GivenAnswer {
  state: AnswerState;
  /**
   * Empty when nothing was added.
   */
  note: string;
  /**
   * When it was given, `null` for a comment an earlier version marked as handled.
   */
  at: string | null;
  /**
   * When the comment answered had last changed: changed since, it is open.
   */
  changed: string;
  /**
   * What an agent did, for the author to judge, missing where it did nothing:
   * when not done, answered without an agent, or answered by an earlier version.
   */
  edit?: EditKind;
  /**
   * Whether only text for the code is left to act on, missing where it is not.
   */
  isForCode?: true;
}

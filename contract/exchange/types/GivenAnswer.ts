import type { AnswerState } from "#exchange/types/AnswerState.ts";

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
}

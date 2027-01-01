import type { Entry } from "#notes/types/Entry.ts";
import type { Judgement } from "#notes/types/Judgement.ts";
import type { Moment } from "#notes/types/Moment.ts";
import type { LeftOut } from "#privacy";

/**
 * What is kept of anything written in the layer, whatever it is about.
 */
export interface Note extends Moment {
  id: string;
  visit: string;
  /**
   * The path of the page it was left on.
   */
  page: string;
  /**
   * Its author has not closed it yet, so it may stop short.
   */
  draft: boolean;
  /**
   * When it was first written, and last changed.
   */
  written: string;
  changed: string;
  /**
   * What its author said back, in order.
   */
  replies: readonly Entry[];
  /**
   * What they last settled of it once handled, `null` when they never did.
   */
  judgement: Judgement | null;
  /**
   * What the page held that the project keeps private.
   */
  leftOut: LeftOut;
}

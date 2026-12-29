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
   * What the page held that the project keeps private.
   */
  leftOut: LeftOut;
}

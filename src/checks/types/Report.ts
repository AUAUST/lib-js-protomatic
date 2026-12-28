import type { PageMeasure } from "#checks/types/PageMeasure.ts";

/**
 * What the files and the page were as a Send was reported.
 */
export interface Report {
  /**
   * When the Send it told was pressed.
   */
  sent: string;
  /**
   * The files the server saw change since.
   */
  touched: ReadonlySet<string>;
  /**
   * What each file held.
   */
  texts: ReadonlyMap<string, string>;
  /**
   * What the page showed, `null` when none was open.
   */
  before: Promise<PageMeasure | null>;
}

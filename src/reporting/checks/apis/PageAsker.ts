import type { MeasureRequest, PageMeasure } from "#exchange";

interface AskOptions {
  /**
   * Whether a page left stale is asked to reload, rather than left as it is.
   */
  isRenewing: boolean;
}

/**
 * Asks the pages a server has open to measure themselves.
 */
export interface PageAsker {
  /**
   * What each page answers. One still to reload is waited for, then left out.
   */
  ask(
    request: Omit<MeasureRequest, "id">,
    options: AskOptions,
  ): Promise<readonly PageMeasure[]>;
  /**
   * Takes what a page measured for the request of this id, any other left out.
   */
  answer(id: string, measure: unknown): void;
}

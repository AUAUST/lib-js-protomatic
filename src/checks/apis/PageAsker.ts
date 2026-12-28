import type { MeasureRequest, PageMeasure } from "#checks/types";

/**
 * Asks the pages a server has open to measure themselves.
 */
export interface PageAsker {
  /**
   * The answer showing the most comments, `null` when no page gives one.
   */
  ask(request: Omit<MeasureRequest, "id">): Promise<PageMeasure | null>;
  /**
   * Takes what a page measured for the request of this id, any other left out.
   */
  answer(id: string, measure: unknown): void;
}

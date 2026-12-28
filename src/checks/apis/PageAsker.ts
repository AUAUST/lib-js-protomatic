import type { MeasureRequest, PageMeasure } from "#checks/types";

/**
 * Asks the pages a server has open to measure themselves.
 */
export interface PageAsker {
  /**
   * Notes that the pages open now are to reload, those `path` does not concern
   * aside: none is asked before it has, however late it is told to.
   */
  expectReload(path: string | undefined): void;
  /**
   * Whether a page open now still has to reload.
   */
  isBehind(): boolean;
  /**
   * The answer showing the most comments, `null` when no page gives one. A page
   * still to reload is waited for, then left out.
   */
  ask(request: Omit<MeasureRequest, "id">): Promise<PageMeasure | null>;
  /**
   * Takes what a page measured for the request of this id, any other left out.
   */
  answer(id: string, measure: unknown): void;
}

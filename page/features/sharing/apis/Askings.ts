import type { AskEnding } from "#page/features/sharing/types";

/**
 * What other pages were asked, and did not end yet.
 */
export interface Askings {
  /**
   * Has a page save, however long it takes while it is heard.
   */
  ask(page: string): Promise<AskEnding>;
  /**
   * A page told something, whatever it is.
   */
  hear(page: string): void;
  /**
   * Does nothing for one ended already.
   */
  end(ask: string, ending: AskEnding): void;
  /**
   * Ends all asked of a page, or of all.
   */
  leave(ending: AskEnding, page?: string): void;
}

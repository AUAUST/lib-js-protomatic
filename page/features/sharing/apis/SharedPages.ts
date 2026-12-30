import type { BarOutcome } from "#page/features/bar";
import type { Asked, PageOffer } from "#page/features/sharing/types";

/**
 * The pages one bar stands for, as each told last.
 */
export interface SharedPages {
  /**
   * Those open, by their id, the first to tell first.
   */
  all(): ReadonlyMap<string, PageOffer>;
  /**
   * The id of the one used last, or chosen since, `null` when none is open.
   */
  acted(): string | null;
  /**
   * Resolves to what the page answers once done, `null` when it has nothing
   * to tell or left before.
   */
  ask(page: string, asked: Asked): Promise<BarOutcome | null>;
  /**
   * Asks every page but this one.
   */
  askOthers(
    page: string,
    asked: Asked,
  ): Promise<readonly (BarOutcome | null)[]>;
}

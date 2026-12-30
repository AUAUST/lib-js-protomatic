import type { BarOutcome } from "#page/features/bar/types/BarOutcome.ts";

/**
 * What a page hands over before another one acts for all.
 */
export interface BarGathering {
  /**
   * Whether all it holds is handed over already.
   */
  isDone: boolean;
  /**
   * Resolves to what keeps the other page from acting, `null` when nothing.
   */
  run(): Promise<BarOutcome | null>;
}

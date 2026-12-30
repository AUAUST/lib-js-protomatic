import type { BarStatus } from "#page/features/bar";
import type { OfferedAction } from "#page/features/sharing/types/OfferedAction.ts";

/**
 * All a page tells the shared bar.
 */
export interface PageOffer {
  /**
   * What the bar names it by.
   */
  name: string;
  /**
   * Where it is.
   */
  address: string;
  /**
   * When its author used it last, or chose it in the bar.
   */
  usedAt: number;
  status: BarStatus | null;
  actions: readonly OfferedAction[];
  /**
   * What its author is in the middle of, `null` when nothing.
   */
  mode: { title: string; actions: readonly OfferedAction[] } | null;
}

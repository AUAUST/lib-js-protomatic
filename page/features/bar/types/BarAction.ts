import type { BarOutcome } from "#page/features/bar/types/BarOutcome.ts";
import type { MenuEntry } from "#page/interface/menus";

/**
 * What an author can do from the bar, as it stands now.
 */
export interface BarAction extends Omit<MenuEntry, "entries" | "run"> {
  /**
   * Whether it stands in the bar itself, rather than under "⋯".
   */
  isPrimary?: boolean;
  /**
   * Those it opens.
   */
  actions?(): readonly BarAction[];
  /**
   * An action ending later answers its outcome, which the bar tells.
   */
  run?: (() => Promise<BarOutcome>) | (() => void);
}

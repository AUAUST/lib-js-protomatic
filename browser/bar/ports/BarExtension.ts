import type { BarAction } from "../types/BarAction.ts";

/**
 * What one concern puts in the bar, asked for at each refresh.
 */
export interface BarExtension {
  /**
   * What it tells its author, pressed to know more, `null` when nothing.
   */
  status?: () => BarAction | null;
  actions: () => readonly BarAction[];
  /**
   * What replaces the statuses and actions of every extension while it lasts,
   * `null` otherwise.
   */
  mode?: () => readonly BarAction[] | null;
}

import type { BarAction } from "../types/BarAction.ts";
import type { BarMode } from "../types/BarMode.ts";
import type { BarStatus } from "../types/BarStatus.ts";

/**
 * What one concern puts in the bar, asked for at each refresh.
 */
export interface BarExtension {
  /**
   * What the handle tells of it, `null` when nothing.
   */
  status?: () => BarStatus | null;
  actions: () => readonly BarAction[];
  /**
   * What its author is doing until they leave it, `null` otherwise.
   */
  mode?: () => BarMode | null;
}

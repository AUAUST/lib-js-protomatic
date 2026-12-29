import type {
  BarAction,
  BarField,
  BarMode,
  BarStatus,
} from "#page/features/bar/types";

/**
 * What one concern puts in the bar, asked for at each refresh.
 */
export interface BarExtension {
  /**
   * What stands under the actions, the first one given alone, focused as the
   * bar opens unless by touch.
   */
  field?: BarField;
  /**
   * What the handle tells of it, `null` when nothing.
   */
  status?(): BarStatus | null;
  /**
   * Asked again at each drawing of the bar.
   */
  actions(): readonly BarAction[];
  /**
   * What its author is doing until they leave it, `null` otherwise.
   */
  mode?(): BarMode | null;
}

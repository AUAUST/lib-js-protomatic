import type { BarOutcome } from "./BarOutcome.ts";

/**
 * A button of the bar, as it stands now.
 */
export interface BarAction {
  /**
   * Tells it from the others of its extension, whatever it reads.
   */
  id: string;
  text: string;
  /**
   * What names it where its text does not.
   */
  label?: string;
  title?: string;
  /**
   * The key pressed with `Alt` for it, which its extension listens to.
   */
  shortcut?: string;
  isDisabled?: boolean;
  /**
   * Whether it shows only where the author may touch the screen.
   */
  isForTouch?: boolean;
  /**
   * Whether the bar opens on it: on the first such one, or the first
   * action when none is.
   */
  isMain?: boolean;
  /**
   * Whether it stays while a mode replaces the others.
   */
  isLasting?: boolean;
  /**
   * An action ending later answers its outcome, which the bar tells.
   */
  run: () => Promise<BarOutcome> | void;
}

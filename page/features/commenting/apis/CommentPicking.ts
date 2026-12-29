import type { Picker } from "#page/interface/picker";

/**
 * Picking an element, then choosing in its menu what to say of it.
 */
export interface CommentPicking extends Picker {
  /**
   * Whether the author is choosing an element.
   */
  isPicking(): boolean;
  /**
   * Shows in the menu the comment as it is now.
   */
  refresh(): void;
  /**
   * Leaves picking and closes the menu.
   */
  leave(): void;
}

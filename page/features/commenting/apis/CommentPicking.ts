import type { Picker } from "#page/interface/picker";

/**
 * Picking an element, then choosing in its menu, or in the panel on a phone,
 * what to say of it, or what the text its author wrote before is, unless picking
 * began by the keys of the picker. It begins and ends in all open pages at once.
 */
export interface CommentPicking extends Picker {
  /**
   * Whether the author is choosing an element.
   */
  isPicking(): boolean;
  /**
   * The text being picked for, empty without one, `null` when not picking.
   */
  picked(): string | null;
  /**
   * Picks for `text` as another page does, unless picking already.
   */
  followStart(text: string): void;
  /**
   * Leaves picking as another page did.
   */
  followStop(): void;
  /**
   * Empties the field of a text a comment holds now.
   */
  forgetText(text: string): void;
  /**
   * Shows in the menu the comment as it is now.
   */
  refresh(): void;
  /**
   * Leaves picking and closes the menu.
   */
  leave(): void;
}

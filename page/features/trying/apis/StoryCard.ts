import type { Persona } from "#exchange";

/**
 * The card telling the author who they play, which a press or a scroll on the
 * page closes on a phone.
 */
export interface StoryCard {
  /**
   * Tells of a persona, unless its author closed the card, or shows nothing.
   */
  show(persona: Persona | null): void;
  /**
   * Whether its author left it open, though no persona may be shown.
   */
  isOpen(): boolean;
  /**
   * Opens or closes it, which a reload keeps.
   */
  toggle(isOpen: boolean): void;
}

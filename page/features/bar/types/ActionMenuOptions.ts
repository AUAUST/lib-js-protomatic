import type { BarExtension } from "#page/features/bar/ports";
import type { BarOutcome } from "#page/features/bar/types";

export interface ActionMenuOptions {
  /**
   * Those whose actions it offers, read again each time.
   */
  extensions: readonly BarExtension[];
  /**
   * Whether it opens again as soon as it closes.
   */
  isKeptOpen: boolean;
  /**
   * Whether nothing of it shows for now, an outcome included.
   */
  isHidden(): boolean;
  /**
   * What is pressed without closing it.
   */
  around: readonly Element[];
  /**
   * Where the handle is, beside which it opens again to tell an outcome.
   */
  beside(): DOMRect;
  /**
   * What it covers changed.
   */
  onMove(): void;
  /**
   * An action ended with an outcome, or the last one no longer holds.
   */
  onTell(told: BarOutcome | null): void;
}

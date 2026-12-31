import type { BarExtension } from "#page/features/bar/ports";
import type { BarOutcome } from "#page/features/bar/types";

export interface ActionMenuOptions {
  /**
   * Those whose actions it offers, read again each time.
   */
  extensions: readonly BarExtension[];
  /**
   * What is pressed without closing it.
   */
  around: readonly Element[];
  /**
   * Where the handle is, beside which it opens again to tell an outcome.
   */
  beside(): DOMRect;
  /**
   * Told as its author opens it, not as it opens again to tell an outcome.
   */
  onOpen(): void;
  /**
   * What it covers changed.
   */
  onMove(): void;
  /**
   * An action ended with an outcome, or the last one no longer holds.
   */
  onTell(told: BarOutcome | null): void;
}

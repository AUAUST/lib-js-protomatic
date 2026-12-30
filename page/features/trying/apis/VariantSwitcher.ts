import type { BarStatus } from "#page/features/bar";
import type { Switcher } from "#page/features/trying/apis/Switcher.ts";

/**
 * Passes from one variant to another, by its name too.
 */
export interface VariantSwitcher extends Switcher {
  /**
   * Resolves once the page drew it, at once when it shows or is not declared.
   */
  show(name: string): Promise<void>;
  /**
   * The one shown and its place, `null` when none is declared.
   */
  status(): BarStatus | null;
  /**
   * Shows a variant by its place, the one shown before, or the next or previous
   * one, and tells whether the key was for it.
   */
  takeKey(event: KeyboardEvent): boolean;
}

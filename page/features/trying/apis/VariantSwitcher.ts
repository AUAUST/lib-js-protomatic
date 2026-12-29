import type { Switcher } from "#page/features/trying/apis/Switcher.ts";

/**
 * Passes from one variant to another, by its name too.
 */
export interface VariantSwitcher extends Switcher {
  /**
   * Resolves once the page drew it, at once when it shows or is not declared.
   */
  show(name: string): Promise<void>;
}

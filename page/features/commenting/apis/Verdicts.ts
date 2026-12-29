import type { VariantVerdict } from "#notes";

/**
 * The verdicts on the variants of this page, one at most on each.
 */
export interface Verdicts {
  /**
   * The one given on the variant of that name, `null` when none stands.
   */
  on(name: string): VariantVerdict["choice"] | null;
  /**
   * Gives one on the variant shown, in place of another, or takes it back when
   * it stands already, its texts then left on the whole page.
   */
  give(choice: VariantVerdict["choice"]): void;
  /**
   * Opens the texts of one, given first unless it stands.
   */
  write(choice: VariantVerdict["choice"]): void;
}

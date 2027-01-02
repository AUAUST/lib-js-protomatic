import type { Verdicts } from "#page/features/commenting";

export interface TryingOptions {
  /**
   * Those its author gives on the variants, none offered without.
   */
  verdicts?: Verdicts;
  /**
   * Told as another variant is chosen, and once the page drew it.
   */
  onVariant?(): void;
}

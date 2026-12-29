import type { Mark } from "#page/features/marks/types";

/**
 * The marks laid over the commented elements.
 */
export interface Marks {
  /**
   * Replaces every mark shown.
   */
  show(marks: readonly Mark[]): void;
}

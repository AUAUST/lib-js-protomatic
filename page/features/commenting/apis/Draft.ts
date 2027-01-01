import type { BarField } from "#page/features/bar";

/**
 * A text written before what it is on is chosen, kept in the tab until then.
 */
export interface Draft {
  /**
   * Where its author writes it.
   */
  field: BarField;
  /**
   * What is written, empty when nothing is.
   */
  text(): string;
  /**
   * Forgets it, once a comment holds it.
   */
  clear(): void;
  /**
   * Forgets it if it is `placed`, which a comment holds now.
   */
  forget(placed: string): void;
}

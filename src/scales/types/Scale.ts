/**
 * The values a project allows for one purpose, each under the name code writes.
 */
export interface Scale {
  /**
   * How code writes a step, `*` standing for its name, such as `text-*` or
   * `var(--space-*)`.
   */
  written: readonly string[];
  /**
   * The value of each step by its name, from the smallest to the largest.
   */
  steps: ReadonlyMap<string, string> | Readonly<Record<string, string>>;
}

export interface MissingRules {
  /**
   * The path or address of their style sheet, `null` when it has none.
   */
  sheet: string | null;
  selectors: readonly string[];
  cause: string;
}

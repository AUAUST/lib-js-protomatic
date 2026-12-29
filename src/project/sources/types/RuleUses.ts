/**
 * The files of a project writing the names a rule selects by.
 */
export interface RuleUses {
  /**
   * As the page gives it.
   */
  selector: string;
  /**
   * `null` when it selects by no name a file would write.
   */
  files: readonly string[] | null;
  /**
   * Others that may use it, writing part of its names or composing one.
   */
  possible: readonly string[];
}

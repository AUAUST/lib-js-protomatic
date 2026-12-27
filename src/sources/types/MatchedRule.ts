/**
 * A rule that applied to an element, as the page holds it.
 */
export interface MatchedRule {
  /**
   * The path or address of its style sheet, or of the page holding it, `null`
   * when a script built it.
   */
  file: string | null;
  selector: string;
  /**
   * The at-rules it applied under, the outermost first.
   */
  conditions: readonly string[];
  declarations: string;
  /**
   * The value there of each custom property its declarations use.
   */
  properties: Readonly<Record<string, string>>;
}

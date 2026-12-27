/**
 * A rule as its file writes it.
 */
export interface AuthoredRule {
  file: string;
  line: number;
  selector: string;
  /**
   * What its selector means once out of the rules around it.
   */
  key: string;
  conditions: readonly string[];
  declarations: string;
}

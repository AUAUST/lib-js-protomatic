import type { Declaration } from "#project/sources/types/Declaration.ts";

/**
 * A rule as its file writes it.
 */
export interface AuthoredRule {
  file: string;
  selector: string;
  /**
   * What its selector means once out of the rules around it.
   */
  key: string;
  conditions: readonly string[];
  declarations: readonly Declaration[];
}

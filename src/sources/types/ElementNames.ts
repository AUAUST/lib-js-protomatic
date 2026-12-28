/**
 * What code may call an element by.
 */
export interface ElementNames {
  tag: string;
  id: string;
  classes: readonly string[];
  /**
   * Its data attributes, by their full name.
   */
  attributes: Readonly<Record<string, string>>;
}

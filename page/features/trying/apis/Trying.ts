/**
 * What the project declares, offered from the bar.
 */
export interface Trying {
  /**
   * Offers what the page declares now, and tells it what is chosen when it
   * does not know it yet.
   */
  refresh(): void;
  /**
   * Resolves once the page draws the variant of that name.
   */
  showVariant(name: string): Promise<void>;
}

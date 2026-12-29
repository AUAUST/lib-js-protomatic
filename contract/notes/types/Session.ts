export interface Session {
  id: string;
  browser: string;
  density: number;
  /**
   * What the project adds, `null` when it adds nothing.
   */
  facts: unknown;
}

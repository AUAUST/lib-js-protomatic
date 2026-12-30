/**
 * When the author used the page last.
 */
export interface LastUse {
  at(): number;
  /**
   * Counts as a use of it now.
   */
  mark(): void;
  /**
   * Has the page know it still once it is loaded again.
   */
  keep(): void;
}

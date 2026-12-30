export interface SharedPagesOptions {
  /**
   * Where the server answers, which the pages sharing a bar have in common.
   */
  address: string;
  /**
   * What the pages tell changed.
   */
  onChange(): void;
  /**
   * What the bar told last no longer holds in the page it acts on.
   */
  onForget(): void;
}

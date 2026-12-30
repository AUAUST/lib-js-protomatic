export interface SharedBarOptions {
  /**
   * Where the server answers, which the pages sharing a bar have in common.
   */
  address: string;
  /**
   * Told when another page may have saved something.
   */
  onOther(): void;
}

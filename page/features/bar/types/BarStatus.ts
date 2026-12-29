export interface BarStatus {
  /**
   * What the author reads of it.
   */
  text: string;
  /**
   * Whether it asks for their attention, which marks the handle.
   */
  isAlert: boolean;
  /**
   * What the handle shows of it at rest, two characters at most.
   */
  sign?: string;
}

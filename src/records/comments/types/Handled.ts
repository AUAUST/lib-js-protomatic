export interface Handled {
  /**
   * When each comment handled had last changed, by its id.
   */
  comments: Readonly<Record<string, string>>;
}

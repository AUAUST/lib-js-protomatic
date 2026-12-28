export interface Sent {
  at: string;
  /**
   * When each comment had last changed then, by its id, missing from what an
   * earlier version saved.
   */
  comments?: Readonly<Record<string, string>>;
}

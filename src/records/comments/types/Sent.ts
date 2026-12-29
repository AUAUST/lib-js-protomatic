export interface Sent {
  at: string;
  /**
   * Where its author was, private parts left out, missing when an earlier
   * version told none.
   */
  address?: string | null;
  /**
   * When each comment had last changed then, by its id, missing from what an
   * earlier version saved.
   */
  comments?: Readonly<Record<string, string>>;
}

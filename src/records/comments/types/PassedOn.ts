/**
 * The comments passed on that were told to whoever waits for them alone.
 */
export interface PassedOn {
  /**
   * When each had last changed, by its id.
   */
  comments: Readonly<Record<string, { changed: string }>>;
}

/**
 * The page a comment is about, kept beside it once its author writes in it.
 */
export interface PageKeeper {
  /**
   * Reads the page as a comment is started.
   */
  read: (id: string) => void;
  /**
   * Keeps the page read for this comment, unless it is kept already.
   */
  keep: (id: string) => void;
  /**
   * Resolves once the server answered for every page kept.
   */
  settle: () => Promise<void>;
}

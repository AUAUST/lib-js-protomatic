/**
 * How a comment comes to be written in, new or not.
 */
export interface CommentOpening {
  /**
   * Starts a comment, on the whole page when `null`, kept once its author leaves
   * something in it, and gives its id.
   */
  start(element: Element | null): string;
  /**
   * Opens a comment beside its element, in its page when it is of another.
   */
  open(id: string): void;
  /**
   * Opens a comment on a new text, its meanings offered, `text` being that
   * one unless empty.
   */
  openNew(id: string, text: string): void;
  /**
   * Opens a comment awaiting its author, `text` being their reply unless empty.
   */
  reply(id: string, text: string): void;
  /**
   * Opens the comment on the whole page, starting it when none is open, `text`
   * added to it unless empty, as a reply where it awaits its author.
   */
  openPage(text: string): void;
  /**
   * Opens again the one a load of the page closed, if any.
   */
  reopen(): void;
  /**
   * Resolves once those started hold the version of the code and the facts of
   * the project, or lack them for good.
   */
  settle(): Promise<void>;
}

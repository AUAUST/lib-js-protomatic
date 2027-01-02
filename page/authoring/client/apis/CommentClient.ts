import type { KeptPage, PageMeasure } from "#exchange";
import type { CodeVersion, PageComment } from "#notes";
import type { NoteClient } from "#page/authoring/client/apis/NoteClient.ts";

/**
 * What the server keeps of the comments on the design.
 */
export interface CommentClient extends NoteClient<PageComment> {
  /**
   * Keeps what describes the page beside its comment, never in it.
   */
  keepPage(id: string, page: KeptPage): Promise<void>;
  /**
   * The version of the project's code, `null` when unknown.
   */
  readVersion(): Promise<CodeVersion | null>;
  /**
   * Tells the agent the author is done, and the address of the page they are on.
   */
  send(page: string): Promise<void>;
  /**
   * Answers the server's request of this id with what the page shows.
   */
  answer(request: string, measure: PageMeasure): Promise<void>;
}

import type { PageMeasure } from "../../../src/checks/types/PageMeasure.ts";
import type { KeptPage } from "../../../src/states/types/KeptPage.ts";
import type { PageComment } from "../../../src/notes/index.ts";
import type { CodeVersion } from "../../../src/notes/index.ts";
import type { NoteClient } from "./NoteClient.ts";

export interface CommentClient extends NoteClient<PageComment> {
  /**
   * Keeps what describes the page beside its comment, never in it.
   */
  keepPage: (id: string, page: KeptPage) => Promise<void>;
  readVersion: () => Promise<CodeVersion | null>;
  /**
   * Tells the agent the author is done.
   */
  send: () => Promise<void>;
  /**
   * Answers the server's request of this id with what the page shows.
   */
  answer: (request: string, measure: PageMeasure) => Promise<void>;
}

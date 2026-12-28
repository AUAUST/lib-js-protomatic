import type { Note } from "./Note.ts";
import type { PageComment } from "./PageComment.ts";

export interface CodeVersion {
  commit: string;
  /**
   * Whether files changed since that commit.
   */
  changed: boolean;
}

export interface Session {
  id: string;
  browser: string;
  density: number;
  /**
   * What the project adds, `null` when it adds nothing.
   */
  facts: unknown;
}

export interface Visit {
  id: string;
  session: string;
  address: string;
  title: string;
  language: string;
  /**
   * `null` when the server knows none, or has not answered yet.
   */
  code: CodeVersion | null;
  facts: unknown;
}

/**
 * A comment, with the visit and the session it was left in.
 */
export interface Submission<Kept extends Note = PageComment> {
  comment: Kept;
  visit: Visit;
  session: Session;
}

import type { PageComment } from "./PageComment.ts";

export interface Session {
  id: string;
}

export interface Visit {
  id: string;
  session: string;
  address: string;
  title: string;
}

/**
 * A comment, with the visit and the session it was left in.
 */
export interface Submission {
  comment: PageComment;
  visit: Visit;
  session: Session;
}

import type { Note } from "#notes/types/Note.ts";
import type { PageComment } from "#notes/types/PageComment.ts";
import type { Session } from "#notes/types/Session.ts";
import type { Visit } from "#notes/types/Visit.ts";

/**
 * A comment, with the visit and the session it was left in.
 */
export interface Submission<Kept extends Note = PageComment> {
  comment: Kept;
  visit: Visit;
  session: Session;
}

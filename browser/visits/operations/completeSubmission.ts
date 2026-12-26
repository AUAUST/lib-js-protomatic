import type {
  CodeVersion,
  Session,
  Submission,
  Visit,
} from "../../client/index.ts";
import { reuse } from "../utils/reuse.ts";
import { settle } from "../utils/settle.ts";

interface Completed {
  visit: Visit;
  session: Session;
  /**
   * What the project adds to the comment itself.
   */
  facts: unknown;
}

/**
 * Adds the version of the code and the project's facts, sharing the visit and
 * session of an earlier comment left in the same state.
 */
export async function completeSubmission(
  { visit, session }: Submission,
  readVersion: () => Promise<CodeVersion | null>,
): Promise<Completed> {
  const project = window.protomatic;

  const [code, sessionFacts, visitFacts, facts] = await Promise.all([
    settle("the version of the code", readVersion),
    settle("window.protomatic.session", () => project?.session?.()),
    settle("window.protomatic.visit", () => project?.visit?.()),
    settle("window.protomatic.comment", () => project?.comment?.()),
  ]);

  const sharedSession = reuse("protomatic:session", {
    ...session,
    facts: sessionFacts,
  });

  return {
    session: sharedSession,
    visit: reuse("protomatic:visit", {
      ...visit,
      session: sharedSession.id,
      code,
      facts: visitFacts,
    }),
    facts,
  };
}

import { awaitAll } from "@auaust/toolkit/async";

import { reuse } from "#page/authoring/visits/operations/reuse.ts";
import { settle } from "#page/authoring/visits/operations/settle.ts";
import type {
  CodeVersion,
  Session,
  Submission,
  Visit,
} from "#page/authoring/client";
import type { TextStore } from "#page/authoring/keeping";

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
 * session of an earlier comment of `tab` left in the same state.
 */
export async function completeSubmission(
  { visit, session }: Submission,
  readVersion: () => Promise<CodeVersion | null>,
  tab: TextStore,
): Promise<Completed> {
  const project = globalThis.protomatic;

  const [code, sessionFacts, visitFacts, facts] = await awaitAll([
    settle("the version of the code", readVersion),
    settle("window.protomatic.session", () => {
      return project?.session?.();
    }),
    settle("window.protomatic.visit", () => {
      return project?.visit?.();
    }),
    settle("window.protomatic.comment", () => {
      return project?.comment?.();
    }),
  ]);

  const sharedSession = reuse(tab, "protomatic:session", {
    ...session,
    facts: sessionFacts,
  });

  return {
    session: sharedSession,
    visit: reuse(tab, "protomatic:visit", {
      ...visit,
      session: sharedSession.id,
      code,
      facts: visitFacts,
    }),
    facts,
  };
}

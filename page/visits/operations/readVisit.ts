import { readTitle } from "#page/privacy";
import { createId } from "#page/visits/operations/createId.ts";
import type { Session, Visit } from "#page/client";

/**
 * What is known at once of the visit and the session, under ids of their own.
 */
export function readVisit(): { visit: Visit; session: Session } {
  const session = {
    id: createId(),
    browser: navigator.userAgent,
    density: devicePixelRatio,
    facts: null,
  };

  return {
    session,
    visit: {
      id: createId(),
      session: session.id,
      address: location.href,
      title: readTitle(),
      language: document.documentElement.lang,
      code: null,
      facts: null,
    },
  };
}

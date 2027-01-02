import { createId } from "#page/authoring/visits/operations/createId.ts";
import { readAddress } from "#page/authoring/visits/operations/readAddress.ts";
import { readTitle } from "#page/reading/privacy";
import type { Session, Visit } from "#page/authoring/client";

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
      address: readAddress(),
      title: readTitle(),
      language: document.documentElement.lang,
      code: null,
      facts: null,
    },
  };
}

import type { Session, Visit } from "../../client/index.ts";
import { createId } from "../utils/createId.ts";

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
      title: document.title,
      language: document.documentElement.lang,
      code: null,
      facts: null,
    },
  };
}

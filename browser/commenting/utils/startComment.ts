import type { Submission } from "../../client/index.ts";
import { describeElement } from "../../elements/index.ts";
import { readSource } from "../../sources/index.ts";
import { createId, readMoment, readVisit } from "../../visits/index.ts";

/**
 * Starts a comment on `element`, on the whole page when `null`.
 */
export function startComment(element: Element | null): Submission {
  const { visit, session } = readVisit();

  const now = new Date().toISOString();

  return {
    visit,
    session,
    comment: {
      id: createId(),
      visit: visit.id,
      page: location.pathname,
      element: element && describeElement(element),
      source: element && readSource(element),
      confident: "",
      unsure: "",
      remember: "",
      kinds: [],
      reactions: [],
      draft: true,
      written: now,
      changed: now,
      ...readMoment(),
      facts: null,
    },
  };
}

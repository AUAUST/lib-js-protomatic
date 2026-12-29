import { describeElement } from "#page/elements";
import { leaveOutPrivate } from "#page/privacy";
import { readSource } from "#page/sources";
import { createId, readLeftOut, readMoment, readVisit } from "#page/visits";
import type { Submission } from "#page/client";

/**
 * Starts a comment on `element`, on the whole page when `null`.
 */
export function startComment(element: Element | null): Submission {
  const { visit, session } = readVisit();

  const now = new Date().toISOString();

  const described = {
    visit,
    element: element && describeElement(element),
    source: element && readSource(element),
    moment: readMoment(),
  };

  const { moment, ...kept } = leaveOutPrivate(described);

  return {
    visit: kept.visit,
    session,
    comment: {
      id: createId(),
      visit: visit.id,
      page: location.pathname,
      element: kept.element,
      source: kept.source,
      confident: "",
      unsure: "",
      remember: "",
      kinds: [],
      reactions: [],
      draft: true,
      written: now,
      changed: now,
      ...moment,
      leftOut: readLeftOut(described),
      facts: null,
    },
  };
}

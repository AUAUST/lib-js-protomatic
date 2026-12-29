import type { Submission } from "../../client/index.ts";
import { describeElement } from "../../elements/index.ts";
import { leaveOutPrivate } from "../../privacy/index.ts";
import { readSource } from "../../sources/index.ts";
import {
  createId,
  readLeftOut,
  readMoment,
  readVisit,
} from "../../visits/index.ts";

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

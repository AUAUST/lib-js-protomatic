import {
  createId,
  readLeftOut,
  readMoment,
  readVariantOn,
  readVisit,
} from "#page/authoring/visits";
import { describeElement } from "#page/reading/elements";
import { readReach } from "#page/reading/measures";
import { leaveOutPrivate } from "#page/reading/privacy";
import { readSource } from "#page/reading/sources";
import type { Submission } from "#page/authoring/client";

/**
 * Starts a comment on `element`, on the whole page when `null`.
 */
export function startComment(element: Element | null): Submission {
  const { visit, session } = readVisit();

  const now = new Date().toISOString();

  const source = element && readSource(element);

  const described = {
    visit,
    element: element && describeElement(element),
    source,
    reach: element && readReach(element, source?.rules ?? []),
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
      reach: kept.reach,
      confident: "",
      unsure: "",
      remember: "",
      code: "",
      kinds: [],
      reactions: [],
      verdict: null,
      draft: true,
      written: now,
      changed: now,
      replies: [],
      judgement: null,
      ...moment,
      variant: readVariantOn(element),
      leftOut: readLeftOut(described),
      facts: null,
    },
  };
}

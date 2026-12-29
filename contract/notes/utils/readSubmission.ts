import { isBoolean, isNumber, isString } from "@auaust/toolkit";

import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { textOf } from "#notes/utils/textOf.ts";
import type {
  CodeVersion,
  Note,
  SavedNote,
  SavedSubmission,
  Submission,
} from "#notes/types";

function readCode(value: unknown): CodeVersion | null {
  const { commit, changed } = fieldsOf(value);

  return isString(commit) && isBoolean(changed) ? { commit, changed } : null;
}

/**
 * Reads something written with the visit and session it was left in, `read`
 * reading what it is.
 */
export function readSubmission<Kept extends Note>(
  { comment, visit, session }: SavedSubmission,
  read: (saved: SavedNote) => Kept,
): Submission<Kept> {
  const { address, title, language, code, facts } = fieldsOf(visit);

  const { browser, density, facts: added } = fieldsOf(session);

  return {
    comment: read(comment),
    visit: {
      id: visit.id,
      session: visit.session,
      address: textOf(address),
      title: textOf(title),
      language: textOf(language),
      code: readCode(code),
      facts: facts ?? null,
    },
    session: {
      id: session.id,
      browser: textOf(browser),
      density: isNumber(density) ? density : 1,
      facts: added ?? null,
    },
  };
}

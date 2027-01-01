import { every, some } from "@auaust/toolkit/array";

import {
  isTagUnder,
  readComment,
  type Entry,
  type SavedNote,
  type Tag,
} from "#notes";
import {
  commentName,
  floating,
  textNames,
  verdictNames,
} from "#notes/constants";
import type { Answer } from "#exchange";

interface Settled extends Pick<Answer, "state" | "note"> {
  /**
   * Whether it asks nothing now, waking no agent though it is not done.
   */
  isKept: boolean;
}

const later = [commentName, textNames.later];

const code = [commentName, textNames.code];

const good = [verdictNames.good];

function holds(entries: readonly Entry[], around: Tag): boolean {
  return some(entries, ({ tag }) => isTagUnder(around, tag));
}

/**
 * Whether an agent has nothing to do of an entry in the design.
 */
function isAskingNothing({ tag, text }: Entry): boolean {
  return (
    isTagUnder(later, tag) ||
    isTagUnder(code, tag) ||
    (isTagUnder(good, tag) && text === "")
  );
}

/**
 * The answer a comment gets as it is sent, needing no agent to read it, `null`
 * when it needs one, as any reply or judgement does.
 */
export function settleComment(saved: SavedNote): Settled | null {
  const { entries, verdict: choice, replies, judgement } = readComment(saved);

  if (replies.length > 0 || judgement !== null) {
    return null;
  }

  if (choice) {
    return {
      state: "passed-on",
      note: "A choice between variants closes a stage",
      isKept: false,
    };
  }

  if (holds(entries, floating)) {
    return {
      state: "passed-on",
      note: "Where it belongs is a matter of layout",
      isKept: false,
    };
  }

  if (entries.length === 0 || !every(entries, isAskingNothing)) {
    return null;
  }

  if (holds(entries, code)) {
    return {
      state: "passed-on",
      note: "Kept for the code, outside the design",
      isKept: true,
    };
  }

  if (!holds(entries, later)) {
    return {
      state: "done",
      note: "Noted",
      isKept: false,
    };
  }

  return holds(entries, good)
    ? null
    : {
        state: "open",
        note: "Kept for later",
        isKept: true,
      };
}

import { every, some } from "@auaust/toolkit/array";

import { readComment, type SavedNote } from "#notes";
import { floating } from "#notes/constants";
import type { Answer } from "#exchange";

interface Settled extends Pick<Answer, "state" | "note"> {
  /**
   * Whether it asks nothing now, waking no agent though it is not done.
   */
  isKept: boolean;
}

/**
 * The answer a comment gets as it is sent, needing no agent to read it, `null`
 * when it needs one, as any reply or judgement does.
 */
export function settleComment(saved: SavedNote): Settled | null {
  const {
    confident,
    unsure,
    remember,
    code,
    kinds,
    reactions,
    verdict: choice,
    replies,
    judgement,
  } = readComment(saved);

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

  const isFloating = some(reactions, ({ verdict, subject, point }) => {
    return (
      verdict === floating.verdict &&
      subject === floating.subject &&
      point === floating.point
    );
  });

  if (isFloating) {
    return {
      state: "passed-on",
      note: "Where it belongs is a matter of layout",
      isKept: false,
    };
  }

  if (confident !== "" || unsure !== "" || kinds.length > 0) {
    return null;
  }

  const isPraise = every(reactions, ({ verdict, text }) => {
    return verdict === "good" && text === "";
  });

  if (!isPraise) {
    return null;
  }

  if (code !== "") {
    return {
      state: "passed-on",
      note: "Kept for the code, outside the design",
      isKept: true,
    };
  }

  if (reactions.length === 0) {
    return remember === ""
      ? null
      : {
          state: "open",
          note: "Kept for later",
          isKept: true,
        };
  }

  return remember === ""
    ? {
        state: "done",
        note: "Noted",
        isKept: false,
      }
    : null;
}

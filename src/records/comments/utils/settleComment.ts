import { every, some } from "@auaust/toolkit/array";

import { readComment, type SavedNote } from "#notes";
import { floating } from "#notes/constants";
import type { Answer } from "#exchange";

type Settled = Pick<Answer, "state" | "note">;

/**
 * The answer a comment gets as it is sent, needing no agent to read it, `null`
 * when it needs one.
 */
export function settleComment(saved: SavedNote): Settled | null {
  const {
    confident,
    unsure,
    remember,
    kinds,
    reactions,
    verdict: choice,
  } = readComment(saved);

  if (choice) {
    return {
      state: "passed-on",
      note: "A choice between variants closes a stage",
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
    };
  }

  if (confident !== "" || unsure !== "" || kinds.length > 0) {
    return null;
  }

  if (reactions.length === 0) {
    return remember === "" ? null : { state: "open", note: "Kept for later" };
  }

  const isPraise = (
    remember === "" &&
    every(reactions, ({ verdict, text }) => {
      return verdict === "good" && text === "";
    })
  );

  return isPraise ? { state: "done", note: "Noted" } : null;
}

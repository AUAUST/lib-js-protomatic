import { choiceNames } from "#notes/constants";
import type { CommentEntry } from "#reporting/reports/types";

/**
 * Tells the Keep or Drop a report told and its author took back, as what
 * to undo of it.
 */
export function writeTakenBack({
  takenBack,
  isDone,
}: Pick<CommentEntry, "takenBack" | "isDone">): readonly string[] {
  if (takenBack === null) {
    return [];
  }

  return [
    `Taken back: the ${choiceNames[takenBack]} told before no longer holds. Undo what was done for it, if anything, so that the edit stands as it was answered before.${isDone ? " The comment stays done, for its author to keep or drop: give it no answer." : ""}`,
  ];
}

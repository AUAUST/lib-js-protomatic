import { writeTime } from "#page/authoring/comments/utils/writeTime.ts";
import type { Answer } from "#exchange";

const names = {
  "open": "Open",
  "taken": "Taken",
  "done": "Done",
  "passed-on": "Passed on",
  "awaiting": "Awaiting you",
} as const;

/**
 * An answer as the author of its comment reads it, in one line.
 */
export function writeAnswer({
  state,
  note,
  at,
  edit,
}: Pick<Answer, "state" | "note" | "at" | "edit">): string {
  return `${names[state]}${edit === "proof" ? " as a proof" : ""}${at === null ? "" : `, ${writeTime(at)}`}${note === "" ? "" : `: ${note}`}`;
}

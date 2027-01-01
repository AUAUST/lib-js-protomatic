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
}: Pick<Answer, "state" | "note" | "at">): string {
  return `${names[state]}${at === null ? "" : `, ${writeTime(at)}`}${note === "" ? "" : `: ${note}`}`;
}

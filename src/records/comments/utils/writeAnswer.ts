import type { Answer } from "#exchange";

const names = {
  "open": "open",
  "taken": "taken",
  "done": "done",
  "passed-on": "passed on",
  "awaiting": "awaiting its author",
} as const;

/**
 * Tells where a comment stands, nothing when it is open and no more was said.
 */
export function writeAnswer(answer: Answer | null): readonly string[] {
  if (!answer || (answer.state === "open" && answer.note === "")) {
    return [];
  }

  const { state, note, at } = answer;

  return [
    `State: ${names[state]}${at === null ? "" : ` since ${at}`}${note === "" ? "" : `: ${note}`}`,
  ];
}

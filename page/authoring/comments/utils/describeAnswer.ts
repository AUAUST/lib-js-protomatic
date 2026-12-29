import type { Answer } from "#exchange";

const names = {
  "open": "Open",
  "taken": "Taken",
  "done": "Done",
  "passed-on": "Passed on",
  "awaiting": "Awaiting you",
} as const;

/**
 * Tells the author where a comment stands, `""` when it is open and no
 * more was said.
 */
export function describeAnswer(answer: Answer | null): string {
  if (!answer || (answer.state === "open" && answer.note === "")) {
    return "";
  }

  const { state, note, at } = answer;

  const time = at === null
    ? ""
    : `, ${new Date(at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}`;

  return `${names[state]}${time}${note === "" ? "" : `: ${note}`}`;
}

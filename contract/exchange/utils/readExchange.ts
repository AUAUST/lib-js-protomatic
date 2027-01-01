import type { Answers, ExchangeEntry } from "#exchange/types";

/**
 * What was said of a comment since its first answer, in order. An agent speaks
 * last when its answer stands, its author when they changed the comment since.
 */
export function readExchange(
  { id, changed = "" }: { id: string; changed?: string },
  answers: Answers,
): readonly ExchangeEntry[] {
  const answer = answers[id];

  if (!answer) {
    return [];
  }

  const entries: ExchangeEntry[] = [];

  let covered = "";

  function addChange(at: string): void {
    if (entries.length > 0 && at > covered) {
      entries.push({ speaker: "author", at });
    }
  }

  for (const given of [...(answer.earlier ?? []), answer]) {
    const { state, note, at } = given;

    addChange(given.changed);

    if (entries.length > 0 || state !== "open" || note !== "") {
      entries.push({
        speaker: "agent",
        state,
        note,
        at,
      });
    }

    covered = given.changed;
  }

  addChange(changed);

  return entries;
}

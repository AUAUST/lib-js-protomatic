import { fieldsOf } from "#notes/utils/fieldsOf.ts";
import { textOf } from "#notes/utils/textOf.ts";
import type { Judgement } from "#notes/types";

export function readJudgement(value: unknown): Judgement | null {
  const { choice, on, changed } = fieldsOf(value);

  return choice === "keep" || choice === "drop" || choice === null
    ? {
        choice,
        on: textOf(on),
        changed: textOf(changed),
      }
    : null;
}

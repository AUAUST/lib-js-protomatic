import { filter, last, map } from "@auaust/toolkit/array";

import { answerTo } from "#exchange/utils/answerTo.ts";
import type { Answers, ExchangeEntry, Judged } from "#exchange/types";

interface Replied extends Judged {
  replies?: readonly { text: string; changed: string }[];
}

/**
 * What the author did after the version `covered`, up to `until`: their replies,
 * then the comment changed since, told only once something was said before.
 */
function readWritten(
  { replies = [], judgement }: Pick<Replied, "replies" | "judgement">,
  { covered, until }: { covered: string; until: string },
  isFirst: boolean,
): readonly ExchangeEntry[] {
  const written = filter(replies, ({ changed }) => {
    return changed > covered && changed <= until;
  });

  const isChanged = until > covered && last(written)?.changed !== until;

  return [
    ...map(written, ({ text, changed }) => {
      return {
        speaker: "author",
        at: changed,
        text,
      } as const;
    }),
    ...(isChanged && !(isFirst && written.length === 0)
      ? [
          {
            speaker: "author",
            at: until,
            text: null,
            ...(judgement?.changed === until && {
              choice: judgement.choice,
            }),
          } as const,
        ]
      : []),
  ];
}

/**
 * What was said of a comment since its first answer, in order. An agent
 * speaks last when its answer stands, its author when they replied or changed
 * the comment since.
 */
export function readExchange(
  comment: Replied,
  answers: Answers,
): readonly ExchangeEntry[] {
  const { id, changed = "" } = comment;

  const answer = answers[id];

  if (!answer) {
    return [];
  }

  const entries: ExchangeEntry[] = [];

  let covered = "";

  for (const given of [...(answer.earlier ?? []), answer]) {
    const { state, note, at, edit } = given;

    entries.push(
      ...readWritten(
        comment,
        { covered, until: given.changed },
        entries.length === 0,
      ),
    );

    if (entries.length > 0 || state !== "open" || note !== "") {
      entries.push({
        speaker: "agent",
        state,
        note,
        at,
        ...(edit && { edit }),
      });
    }

    covered = given.changed;
  }

  return [
    ...entries,
    ...readWritten(
      comment,
      { covered, until: answerTo(comment, answers) ? covered : changed },
      entries.length === 0,
    ),
  ];
}

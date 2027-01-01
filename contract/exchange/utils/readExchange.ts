import { filter, last, map } from "@auaust/toolkit/array";

import type { Answers, ExchangeEntry } from "#exchange/types";

interface Replied {
  id: string;
  changed?: string;
  replies?: readonly { text: string; changed: string }[];
}

/**
 * What the author did after the version `covered`, up to `until`: their replies,
 * then the comment changed since, told only once something was said before.
 */
function readWritten(
  replies: NonNullable<Replied["replies"]>,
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
  { id, changed = "", replies = [] }: Replied,
  answers: Answers,
): readonly ExchangeEntry[] {
  const answer = answers[id];

  if (!answer) {
    return [];
  }

  const entries: ExchangeEntry[] = [];

  let covered = "";

  for (const given of [...(answer.earlier ?? []), answer]) {
    const { state, note, at } = given;

    entries.push(
      ...readWritten(
        replies,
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
      });
    }

    covered = given.changed;
  }

  return [
    ...entries,
    ...readWritten(replies, { covered, until: changed }, entries.length === 0),
  ];
}

import { filter, last, map, toSorted } from "@auaust/toolkit/array";

import type { Answers, ExchangeEntry, Judged } from "#exchange/types";

interface Replied extends Judged {
  replies?: readonly {
    tag?: readonly string[];
    text: string;
    changed: string;
  }[];
}

/**
 * What the author did after the version `covered`, up to `until`: their replies
 * and choice, then the comment changed since, told only once something was said.
 */
function readWritten(
  { replies = [], judgement }: Pick<Replied, "replies" | "judgement">,
  { covered, until }: { covered: string; until: string },
  isFirst: boolean,
): readonly ExchangeEntry[] {
  const isChoiceTold = (
    judgement && (judgement.choice !== null || judgement.changed === until)
  );

  const written = toSorted(
    filter(
      [
        ...map(replies, ({ tag = [], text, changed }) => {
          return {
            speaker: "author",
            at: changed,
            reply: { tag, text },
          } as const;
        }),
        ...(isChoiceTold
          ? [
              {
                speaker: "author",
                at: judgement.changed,
                reply: null,
                choice: judgement.choice,
              } as const,
            ]
          : []),
      ],
      ({ at }) => {
        return at > covered && at <= until;
      },
    ),
    (one, other) => one.at.localeCompare(other.at),
  );

  const isChanged = until > covered && last(written)?.at !== until;

  return [
    ...written,
    ...(isChanged && !(isFirst && written.length === 0)
      ? [
          {
            speaker: "author",
            at: until,
            reply: null,
          } as const,
        ]
      : []),
  ];
}

/**
 * The version the author left, a choice taken back before any answer covered it
 * being as if never given.
 */
function readLastWritten(
  { changed = "", judgement }: Judged,
  covered: string,
): string {
  const isTakenBack = (
    judgement?.choice === null &&
    judgement.changed === changed &&
    judgement.on >= covered
  );

  return isTakenBack ? judgement.on : changed;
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
  const answer = answers[comment.id];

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
      { covered, until: readLastWritten(comment, covered) },
      entries.length === 0,
    ),
  ];
}

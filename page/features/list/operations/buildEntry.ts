import { filter, map } from "@auaust/toolkit/array";

import { nameOf, type PageComment } from "#page/authoring/client";
import { describeJudgement } from "#page/features/list/utils/describeJudgement.ts";
import { describePlace } from "#page/features/list/utils/describePlace.ts";
import { signs } from "#page/features/marks/constants";
import { build, buildButton } from "#page/interface/dom";
import type { CommentListOptions } from "#page/features/list/types";

type EntryOptions = Omit<CommentListOptions, "anchor" | "book"> &
  CommentListOptions["book"];

/**
 * One comment of the list: what it is on, what it says, then how it stands.
 */
export function buildEntry(
  comment: PageComment,
  { summarize, onOpen, ...reading }: EntryOptions,
): HTMLElement {
  const entry = buildButton(nameOf(comment), () => void onOpen(comment.id), {
    className: "entry",
  });

  const sign = build("span", { className: "sign", ariaHidden: "true" });

  const standing = reading.standingOf(comment);

  const state = reading.answerTo(comment)?.state ?? "open";

  sign.dataset.state = state;
  sign.textContent = signs[state];

  const told = filter(
    [
      comment.draft ? "not finished" : "",
      describePlace(comment, standing),
      reading.isAway(comment) ? "its element not showing now" : "",
      describeJudgement(reading.judgement(comment), reading.isDone(comment)),
      reading.describeLastSaid(comment),
    ],
    (text) => text !== "",
  );

  entry.append(
    sign,
    build("span", { className: "words" }, summarize(comment)),
    ...map(told, (text) => build("small", {}, text)),
  );

  return entry;
}

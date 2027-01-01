import { filter, groupByToMap, map } from "@auaust/toolkit/array";

import { readJudgement } from "#exchange";
import { isAwaiting } from "#page/authoring/comments";
import type { PageComment } from "#page/authoring/client";
import type {
  CommentGroup,
  CommentListOptions,
} from "#page/features/list/types";

type Reading = Pick<
  CommentListOptions,
  "answerTo" | "isAway" | "isDone" | "judging" | "standingOf"
>;

/**
 * Groups the comments by where they are: those waiting for their author first,
 * then those of the page shown, and those judged or done last.
 */
export function groupComments(
  comments: readonly PageComment[],
  { answerTo, isAway, isDone, judging, standingOf }: Reading,
): readonly CommentGroup[] {
  function isQuestion(comment: PageComment): boolean {
    return isAwaiting(answerTo(comment));
  }

  function isJudged(comment: PageComment): boolean {
    return readJudgement(comment) !== null && !isQuestion(comment);
  }

  const open = filter(comments, (comment) => {
    return !(isDone(comment) || isQuestion(comment) || isJudged(comment));
  });

  const gone = filter(open, (comment) => standingOf(comment) === "gone");

  const variants = groupByToMap(
    filter(open, (comment) => standingOf(comment) === "variant"),
    ({ variant }) => variant,
  );

  const pages = groupByToMap(
    filter(open, (comment) => standingOf(comment) === "page"),
    ({ page }) => page,
  );

  return filter(
    [
      {
        title: "Questions for you",
        comments: filter(comments, isQuestion),
      },
      {
        title: "Done, to keep or drop",
        comments: filter(comments, (comment) => judging(comment) === "due"),
      },
      {
        title: "Saved, their element not showing now",
        comments: filter(open, isAway),
      },
      {
        title: "This page",
        comments: filter(open, (comment) => {
          return standingOf(comment) === "here" && !isAway(comment);
        }),
      },
      ...map([...variants], ([variant, each]) => {
        return { title: `This page, variant ${variant}`, comments: each };
      }),
      {
        title: "This page, their variant gone",
        comments: gone,
      },
      ...map([...pages], ([title, each]) => {
        return { title, comments: each };
      }),
      {
        title: "Kept or dropped",
        comments: filter(comments, isJudged),
      },
      {
        title: "Done, reopened by writing in them",
        comments: filter(comments, (comment) => {
          return (
            isDone(comment) && !isJudged(comment) && judging(comment) === null
          );
        }),
      },
    ],
    (group) => group.comments.length > 0,
  );
}

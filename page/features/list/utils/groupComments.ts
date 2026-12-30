import { filter, groupByToMap, map } from "@auaust/toolkit/array";

import { isAwaiting } from "#page/authoring/comments";
import type { PageComment } from "#page/authoring/client";
import type {
  CommentGroup,
  CommentListOptions,
} from "#page/features/list/types";

type Reading = Pick<
  CommentListOptions,
  "answerTo" | "isAway" | "isDone" | "standingOf"
>;

/**
 * Groups the comments by where they are, those asking something of their author
 * first, wherever they are, then those of the page shown, and those done last.
 */
export function groupComments(
  comments: readonly PageComment[],
  { answerTo, isAway, isDone, standingOf }: Reading,
): readonly CommentGroup[] {
  function isQuestion(comment: PageComment): boolean {
    return isAwaiting(answerTo(comment));
  }

  const open = filter(comments, (comment) => {
    return !isDone(comment) && !isQuestion(comment);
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
        title: "Done, reopened by writing in them",
        comments: filter(comments, isDone),
      },
    ],
    (group) => group.comments.length > 0,
  );
}

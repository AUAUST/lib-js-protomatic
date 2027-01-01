import {
  filter,
  findLast,
  flatMap,
  groupByToMap,
  includes,
  join,
  last,
  map,
  some,
  toSorted,
} from "@auaust/toolkit/array";

import { isReaction, type PageComment } from "#notes";
import { writeEntries } from "#reporting/reports/utils/writeEntries.ts";

const choices = [
  ["keep", "Kept"],
  ["drop", "Dropped"],
] as const;

/**
 * What a page's stage of variants came to, those of its last verdict alone, as
 * former ones were given in another stage.
 */
function writeStage(
  page: string,
  given: readonly PageComment[],
): readonly string[] {
  const among = last(given)?.verdict?.among ?? [];

  const judged = flatMap(among, (name) => {
    return findLast(given, ({ variant }) => variant === name) ?? [];
  });

  const left = filter(among, (name) => {
    return !some(judged, ({ variant }) => variant === name);
  });

  return [
    `Variants of ${page}, by the verdicts of their author:`,
    ...flatMap(choices, ([choice, title]) => {
      return map(
        filter(judged, ({ verdict }) => verdict?.choice === choice),
        (comment) => {
          return `- ${title}: ${join(
            [
              comment.variant ?? "",
              ...writeEntries(
                filter(comment.entries, ({ tag }) => {
                  return !isReaction(tag);
                }),
              ),
            ],
            "; ",
          )}`;
        },
      );
    }),
    ...(left.length > 0
      ? [
          `- Without a verdict: ${join(left, ", ")}. Not dropped: ask their author.`,
        ]
      : []),
  ];
}

/**
 * Tells the verdicts on each page one of the `reported` comments settles, out of
 * `all` of them, those reported before included.
 */
export function writeVerdicts(
  reported: readonly PageComment[],
  all: readonly PageComment[],
): readonly string[] {
  const pages = map(
    filter(reported, ({ verdict }) => verdict !== null),
    ({ page }) => page,
  );

  const given = toSorted(
    filter(all, ({ page, verdict }) => {
      return verdict !== null && includes(pages, page);
    }),
    (one, other) => one.changed.localeCompare(other.changed),
  );

  return flatMap(
    [...groupByToMap(given, ({ page }) => page)],
    ([page, verdicts]) => writeStage(page, verdicts),
  );
}

import { isString } from "@auaust/toolkit";
import { find, includes, map } from "@auaust/toolkit/array";

import { isRecognised } from "#driving/steps";
import { otherPageOf } from "#reporting/checks/utils/otherPageOf.ts";
import { shorten } from "#reporting/checks/utils/shorten.ts";
import { writeList } from "#reporting/checks/utils/writeList.ts";
import type {
  CommentedElement,
  MeasuredStep,
  StepError,
} from "#reporting/checks/types";

const longest = 1000;

const most = 3;

interface ErrorOptions {
  comments: Readonly<Record<string, CommentedElement>>;
  pathOf(file: string): string;
}

function writeMetOn(
  comment: string,
  steps: readonly MeasuredStep[],
  comments: ErrorOptions["comments"],
): string {
  const opened = find(steps, ({ comments }) => includes(comments, comment));

  const other = opened && otherPageOf(opened);

  if (other) {
    return `at ${other.address}, where the step of ${comment} reopens`;
  }

  if (!opened) {
    return `on the step of ${comment}`;
  }

  const {
    step: { address },
    measure,
  } = opened;

  return isString(measure) || !isRecognised(address, measure, comments)
    ? `at ${address}, which may not show the step of ${comment}`
    : `on the step of ${comment}`;
}

function writeError(
  { message, file, lines, comment }: StepError,
  steps: readonly MeasuredStep[],
  { comments, pathOf }: ErrorOptions,
): string {
  const place = file === null ? "no file told" : pathOf(file);

  const at = lines.length === 1 ? `:${lines[0]}` : "";

  const among = lines.length > 1 ? ` (edited lines ${writeList(lines)})` : "";

  const met = comment === undefined
    ? ""
    : `, met ${writeMetOn(comment, steps, comments)}`;

  return `Error in ${place}${at}${among}${met}: ${shorten(message, longest)}`;
}

/**
 * The first errors, each with the step it was met on, if any, and how
 * many more there are.
 */
export function writeErrors(
  errors: readonly StepError[],
  steps: readonly MeasuredStep[],
  options: ErrorOptions,
): readonly string[] {
  const more = errors.length - most;

  return [
    ...map(errors.slice(0, most), (error) => writeError(error, steps, options)),
    ...(more > 0 ? [`${more} more errors, which may follow from these`] : []),
  ];
}

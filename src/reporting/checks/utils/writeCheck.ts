import { isNotString, isString, toBoolean } from "@auaust/toolkit";
import {
  filter,
  find,
  flatMap,
  includes,
  join,
  map,
} from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { comparePage } from "#driving/steps";
import { compareBoxes } from "#reporting/checks/utils/compareBoxes.ts";
import { compareElements } from "#reporting/checks/utils/compareElements.ts";
import { describeSaved } from "#reporting/checks/utils/describeSaved.ts";
import { writeEdited } from "#reporting/checks/utils/writeEdited.ts";
import { writeList } from "#reporting/checks/utils/writeList.ts";
import { writePlace } from "#reporting/checks/utils/writePlace.ts";
import type { PageMeasure } from "#exchange";
import type {
  CommentedElement,
  EditCheck,
  EditStart,
  MeasuredStep,
  StepError,
} from "#reporting/checks/types";

interface WrittenCheck extends Omit<EditCheck, "failures" | "thrown"> {
  errors: readonly StepError[];
  steps: readonly MeasuredStep[];
}

interface CheckOptions {
  /**
   * By the id of each comment to tell of.
   */
  comments: Readonly<Record<string, CommentedElement>>;
  /**
   * The properties the edited lines declare.
   */
  edited: readonly string[];
  pathOf(file: string): string;
  /**
   * How many characters may be written.
   */
  room: number;
}

const most = {
  shifts: 5,
  errors: 3,
  message: 1000,
  name: 80,
};

/**
 * How many changes of one element are told, fewer until all fits.
 */
const details = [12, 6, 3, 1];

function shorten(text: string, length: number): string {
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

/**
 * What changed around the elements since an earlier measure, when both
 * show one page.
 */
function writeAround(
  before: PageMeasure,
  after: PageMeasure,
): readonly string[] {
  if (before.address !== after.address) {
    return [];
  }

  const shifted = [
    ...new Set(before.shifting).symmetricDifference(new Set(after.shifting)),
  ];

  const around = compareBoxes(before.boxes, after.boxes);

  return [
    ...around,
    ...(shifted.length > 0 && around.length > 0
      ? [
          `Sizes and moves may come from focus or hover, which changed under ${join(shifted.slice(0, most.shifts), " | ")}`,
        ]
      : []),
  ];
}

/**
 * The page a step reopens on, `null` when it is its own.
 */
function otherPageOf({ step, measure }: MeasuredStep): PageMeasure | null {
  return isNotString(measure) && comparePage(step.address, measure) === "other"
    ? measure
    : null;
}

function writeMetOn(comment: string, steps: readonly MeasuredStep[]): string {
  const opened = find(steps, ({ comments }) => includes(comments, comment));

  const other = opened && otherPageOf(opened);

  return other
    ? `at ${other.address}, where the step of ${comment} reopens`
    : `on the step of ${comment}`;
}

function writeAt(
  { starts, isBehind, errors, edited, after, steps }: WrittenCheck,
  { comments, edited: properties, pathOf }: CheckOptions,
  listed: number,
): readonly string[] {
  const [oldest] = starts;

  function startOf(id: string): EditStart | undefined {
    return find(starts, ({ comments: ids }) => includes(ids, id));
  }

  /**
   * What the page showed when a comment was first reported as it stands.
   */
  function beforeOf(id: string): PageMeasure | null {
    return startOf(id)?.before ?? null;
  }

  function writeError({ message, file, lines, comment }: StepError): string {
    const place = file === null ? "no file told" : pathOf(file);

    const at = lines.length === 1 ? `:${lines[0]}` : "";

    const among = lines.length > 1 ? ` (edited lines ${writeList(lines)})` : "";

    const met = comment === undefined
      ? ""
      : `, met ${writeMetOn(comment, steps)}`;

    return `Error in ${place}${at}${among}${met}: ${shorten(message, most.message)}`;
  }

  function writeElement(
    id: string,
    measure: PageMeasure,
    earlier: PageMeasure | null,
  ): string {
    const saved = comments[id];

    const is = measure.elements[id];

    const was = earlier?.elements[id];

    const doubt = is?.isByPlace ? " (told by its place alone)" : "";

    const from = startOf(id);

    const since = from && from !== oldest ? `, since ${from.sent}` : "";

    const start = `- ${id} ${shorten(saved?.name ?? "", most.name)}${doubt}${since}:`;

    if (saved?.isWholePage) {
      return `${start} opened, with no element of its own to measure`;
    }

    if (!is || !saved) {
      return `${start} does not show there now`;
    }

    return was
      ? `${start} ${compareElements(was, is, listed)}`
      : `${start} ${describeSaved(saved, { element: is, width: measure.window.width }, properties, listed)}`;
  }

  /**
   * Only an element known for certain is told of on another page.
   */
  function writeElsewhere(id: string, measure: PageMeasure): string {
    const is = measure.elements[id];

    return is && !is.isByPlace
      ? writeElement(id, measure, null)
      : `- ${id} ${shorten(comments[id]?.name ?? "", most.name)}: not measured, its own page did not open`;
  }

  function writeOpened(opened: MeasuredStep): readonly string[] {
    const { comments: ids, step, measure } = opened;

    const place = writePlace(opened);

    if (isString(measure)) {
      return [
        `${place}: not measured, ${shorten(measure, most.message)}: ${join(ids, ", ")}`,
      ];
    }

    if (otherPageOf(opened)) {
      return [`${place}:`, ...map(ids, (id) => writeElsewhere(id, measure))];
    }

    const { width } = measure.window;

    function earlierOf(id: string): PageMeasure | null {
      const before = beforeOf(id);

      const isSame = (
        before?.address === step.address && before.window.width === width
      );

      return isSame ? before : null;
    }

    return [
      `${place}:`,
      ...map(ids, (id) => writeElement(id, measure, earlierOf(id))),
    ];
  }

  function writeOpen(page: PageMeasure): readonly string[] {
    const shown = filter(keys(comments), (id) => toBoolean(page.elements[id]));

    const before = oldest?.before ?? null;

    const around = before ? writeAround(before, page) : [];

    return shown.length === 0 && around.length === 0
      ? []
      : [
          "In the page its author has open:",
          ...(before && before.window.width !== page.window.width
            ? [
                `The window went from ${before.window.width} to ${page.window.width} wide, which may explain changes`,
              ]
            : []),
          ...map(shown, (id) => writeElement(id, page, beforeOf(id))),
          ...around,
        ];
  }

  const told = new Set([
    ...filter(keys(comments), (id) => toBoolean(after?.elements[id])),
    ...flatMap(steps, ({ comments: ids }) => ids),
  ]);

  const missing = filter(keys(comments), (id) => !told.has(id));

  const isBroken = errors.length > 0 && !after && steps.length === 0;

  return [
    ...map(errors.slice(0, most.errors), writeError),
    ...(errors.length > most.errors
      ? [
          `${errors.length - most.errors} more errors, which may follow from these`,
        ]
      : []),
    ...writeEdited(starts, edited, pathOf),
    ...(keys(comments).length === 0
      ? ["Every comment reported is done, so none was measured"]
      : isBroken
        ? ["Not measured: the pages cannot take the edit until it is fixed"]
        : [
            ...(isBehind
              ? [
                  "Left out: a page its author has open, not reloaded in time after the edit",
                ]
              : []),
            ...(after ? writeOpen(after) : []),
            ...flatMap(steps, writeOpened),
            ...(missing.length > 0
              ? [
                  `Not measured, their address not known: ${join(missing, ", ")}`,
                ]
              : []),
          ]),
  ];
}

/**
 * Writes for an agent what its edits did, errors first, in fewer details
 * when it would not fit.
 */
export function writeCheck(check: WrittenCheck, options: CheckOptions): string {
  let lines: readonly string[] = [];

  for (const listed of details) {
    lines = writeAt(check, options, listed);

    const text = `${join(lines, "\n")}\n`;

    if (text.length <= options.room) {
      return text;
    }
  }

  const note = "More was measured than fits: answer those done, then check again\n";

  let text = "";

  for (const line of lines) {
    if (text.length + line.length + 1 + note.length > options.room) {
      break;
    }

    text += `${line}\n`;
  }

  return `${text}${note}`;
}

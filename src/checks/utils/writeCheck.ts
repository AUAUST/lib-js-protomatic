import { isString, toBoolean } from "@auaust/toolkit";
import { filter, flatMap, join, map } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { compareBoxes } from "#checks/utils/compareBoxes.ts";
import { compareElements } from "#checks/utils/compareElements.ts";
import { describeSaved } from "#checks/utils/describeSaved.ts";
import type {
  CommentedElement,
  EditCheck,
  MeasuredStep,
  PageMeasure,
  StepError,
} from "#checks/types";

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
  files: 12,
  lines: 5,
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

function writeList(items: readonly unknown[]): string {
  const shown = join(map(items.slice(0, most.lines), String), ", ");

  return items.length > most.lines ? `${shown} and more` : shown;
}

function writeFiles(files: readonly string[]): string {
  const more = files.length - most.files;

  return files.length === 0
    ? "no file the pages load"
    : `${join(files.slice(0, most.files), "; ")}${more > 0 ? ` and ${more} more` : ""}`;
}

/**
 * What changed around the elements since the report, when both show one page.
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
          `Sizes and moves may come from focus or hover, which changed under ${join(shifted.slice(0, most.lines), " | ")}`,
        ]
      : []),
  ];
}

function writeAt(
  { isFollowed, isBehind, errors, edited, before, after, steps }: WrittenCheck,
  { comments, edited: properties, pathOf }: CheckOptions,
  listed: number,
): readonly string[] {
  function writeError({ message, file, lines, comment }: StepError): string {
    const place = file === null ? "no file told" : pathOf(file);

    const at = lines.length === 1 ? `:${lines[0]}` : "";

    const among = lines.length > 1 ? ` (edited lines ${writeList(lines)})` : "";

    const met = comment === undefined ? "" : `, met on the step of ${comment}`;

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

    const start = `- ${id} ${shorten(saved?.name ?? "", most.name)}${doubt}:`;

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

  function writeOpened({
    comments: ids,
    step,
    measure,
  }: MeasuredStep): readonly string[] {
    const place = step.state
      ? `On a step opened again, at ${step.address}`
      : `At ${step.address} alone, the state of the step not being kept`;

    if (isString(measure)) {
      return [
        `${place}: not measured, ${shorten(measure, most.message)}: ${join(ids, ", ")}`,
      ];
    }

    const isSame = (
      before?.address === step.address &&
      before.window.width === measure.window.width
    );

    return [
      `${place}:`,
      ...map(ids, (id) => writeElement(id, measure, isSame ? before : null)),
    ];
  }

  function writeOpen(page: PageMeasure): readonly string[] {
    const shown = filter(keys(comments), (id) => toBoolean(page.elements[id]));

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
          ...map(shown, (id) => writeElement(id, page, before)),
          ...around,
        ];
  }

  const files = map(edited, ({ file, lines }) => {
    return `${pathOf(file)}${lines.length > 0 ? `:${writeList(lines)}` : ""}`;
  });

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
    `Edited since the report: ${writeFiles(files)}`,
    ...(isFollowed
      ? []
      : [
          "No Send was reported since the server started, so edits made before it are not known",
        ]),
    ...(keys(comments).length === 0
      ? ["No comment is left to handle, so none was measured"]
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

  const note = "More was measured than fits: handle comments, then check again\n";

  let text = "";

  for (const line of lines) {
    if (text.length + line.length + 1 + note.length > options.room) {
      break;
    }

    text += `${line}\n`;
  }

  return `${text}${note}`;
}

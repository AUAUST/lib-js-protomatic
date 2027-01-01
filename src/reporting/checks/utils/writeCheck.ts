import { isString } from "@auaust/toolkit";
import {
  filter,
  find,
  flatMap,
  includes,
  join,
  map,
  some,
} from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { writePage } from "#driving/steps";
import { compareBoxes } from "#reporting/checks/utils/compareBoxes.ts";
import { isRecognised } from "#reporting/checks/utils/isRecognised.ts";
import { otherPageOf } from "#reporting/checks/utils/otherPageOf.ts";
import { pickEarlier } from "#reporting/checks/utils/pickEarlier.ts";
import { pickShowing } from "#reporting/checks/utils/pickShowing.ts";
import { placeComments } from "#reporting/checks/utils/placeComments.ts";
import { shorten } from "#reporting/checks/utils/shorten.ts";
import { writeEdited } from "#reporting/checks/utils/writeEdited.ts";
import { writeElement } from "#reporting/checks/utils/writeElement.ts";
import { writeErrors } from "#reporting/checks/utils/writeErrors.ts";
import { writePlace } from "#reporting/checks/utils/writePlace.ts";
import { writeUnmeasured } from "#reporting/checks/utils/writeUnmeasured.ts";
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
  message: 1000,
};

/**
 * How many changes of one element are told, fewer until all fits.
 */
const details = [12, 6, 3, 1];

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

function writeAt(
  { starts, isBehind, errors, edited, pages, steps }: WrittenCheck,
  options: CheckOptions,
  listed: number,
): readonly string[] {
  const { comments, edited: properties, pathOf } = options;

  const [oldest] = starts;

  function startOf(id: string): EditStart | undefined {
    return find(starts, ({ comments: ids }) => includes(ids, id));
  }

  const told = {
    starts,
    comments,
    edited: properties,
    listed,
  };

  function writeOpened(opened: MeasuredStep): readonly string[] {
    const { comments: ids, step, measure } = opened;

    const place = writePlace(opened);

    if (isString(measure)) {
      return [
        `${place}: not measured, ${shorten(measure, most.message)}: ${join(ids, ", ")}`,
      ];
    }

    const { width } = measure.window;

    const isOther = otherPageOf(opened) !== null;

    if (isOther || !isRecognised(opened, comments)) {
      const doubt = ". It may not be the step's page, nothing commented being recognised there for certain: a password or a sign-in may be asked at its address, cookies never being kept, and the page its author has open can answer for it";

      const reason = isOther
        ? "its own page did not open"
        : "nothing there telling whether it is its page";

      return [
        `${place}${isOther ? "" : doubt}:`,
        ...map(ids, (id) => {
          const element = measure.elements[id];

          return element && !(isOther && element.isByPlace)
            ? writeElement(id, measure, null, told)
            : writeUnmeasured(id, comments, reason);
        }),
      ];
    }

    function earlierOf(id: string): PageMeasure | null {
      const alike = filter(startOf(id)?.before ?? [], (before) => {
        return before.address === step.address && before.window.width === width;
      });

      return pickShowing(alike, id, []);
    }

    return [
      `${place}:`,
      ...map(ids, (id) => writeElement(id, measure, earlierOf(id), told)),
    ];
  }

  const shownOn = placeComments(pages, starts, keys(comments));

  function writeOpen(page: PageMeasure, index: number): readonly string[] {
    const shown = filter(keys(comments), (id) => shownOn.get(id) === page);

    const isTold = some(pages.slice(0, index), ({ address }) => {
      return address === page.address;
    });

    const before = pickEarlier(page, oldest?.before ?? []);

    const around = before && (shown.length > 0 || !isTold)
      ? writeAround(before, page)
      : [];

    return shown.length === 0 && around.length === 0
      ? []
      : [
          pages.length > 1
            ? `In a page its author has open, at ${writePage(page)}:`
            : "In the page its author has open:",
          ...(before && before.window.width !== page.window.width
            ? [
                `The window went from ${before.window.width} to ${page.window.width} wide, which may explain changes`,
              ]
            : []),
          ...map(shown, (id) => {
            const before = pickShowing(startOf(id)?.before ?? [], id, [page]);

            return writeElement(id, page, before, told);
          }),
          ...around,
        ];
  }

  const placed = new Set([
    ...shownOn.keys(),
    ...flatMap(steps, ({ comments: ids }) => ids),
  ]);

  const missing = filter(keys(comments), (id) => !placed.has(id));

  const isBroken = (
    errors.length > 0 && pages.length === 0 && steps.length === 0
  );

  return [
    ...writeErrors(errors, steps, options),
    ...writeEdited(starts, edited, pathOf),
    ...(keys(comments).length === 0
      ? ["Every comment reported is done, so none was measured"]
      : isBroken
        ? ["Not measured: the pages cannot take the edit until it is fixed"]
        : [
            ...(isBehind
              ? [
                  "Left out: a page its author has open, not reloaded in time after the edit, though asked to",
                ]
              : []),
            ...flatMap(pages, writeOpen),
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

import { resolve } from "node:path";

import { isArray, isPlainObject, isString, toBoolean } from "@auaust/toolkit";
import { filter, flat, flatMap, join, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { fromEntries } from "@auaust/toolkit/object";
import { addIfAbsent } from "@auaust/toolkit/setlike";
import { split } from "@auaust/toolkit/string";

import { launchBrowser } from "#driving/driver";
import { readStep } from "#driving/steps";
import { routes } from "#exchange/constants";
import { askServer } from "#foundation/calls";
import { print, shortenPath } from "#foundation/printing";
import { room } from "#foundation/printing/constants";
import { createCommentStore, listOpen } from "#records/comments";
import { createStateStore } from "#records/states";
import { measureSteps } from "#reporting/checks/operations/measureSteps.ts";
import { readText } from "#reporting/checks/operations/readText.ts";
import { groupSteps } from "#reporting/checks/utils/groupSteps.ts";
import { propertiesIn } from "#reporting/checks/utils/propertiesIn.ts";
import { reachedScope } from "#reporting/checks/utils/reachedScope.ts";
import { readCommented } from "#reporting/checks/utils/readCommented.ts";
import { writeCheck } from "#reporting/checks/utils/writeCheck.ts";
import type {
  EditCheck,
  EditedFile,
  EditError,
  MeasuredStep,
  StepError,
} from "#reporting/checks/types";

/**
 * Over what pages held back, asked to reload, then slow to answer may take.
 */
const patience = 25_000;

function isEditCheck(value: unknown): value is EditCheck {
  return (
    isPlainObject(value) &&
    isArray(value.failures) &&
    isArray(value.thrown) &&
    isArray(value.edited) &&
    isArray(value.pages)
  );
}

async function readEditedProperties(
  edited: readonly EditedFile[],
): Promise<readonly string[]> {
  const texts = await awaitAll(
    map(edited, async ({ file, lines }) => {
      const written = split(await readText(file), "\n");

      return map(lines, (line) => {
        return written[line - 1] ?? "";
      });
    }),
  );

  return propertiesIn(join(flat(texts), "\n"));
}

/**
 * Tells once each error of the steps opened that `known` lacks.
 */
async function locateErrors(
  server: string,
  steps: readonly MeasuredStep[],
  known: readonly EditError[],
): Promise<readonly StepError[]> {
  const errors = flatMap(steps, ({ measure, comments }) => {
    return isString(measure)
      ? []
      : map(measure.errors, (error) => {
          return { error, comment: comments[0] };
        });
  });

  if (errors.length === 0) {
    return [];
  }

  const located = await askServer(server, routes.locateErrors, {
    body: map(errors, ({ error }) => error),
    patience,
  });

  const told = new Set(map(known, (error) => JSON.stringify(error)));

  return flatMap(isArray(located) ? located : [], (error, index) => {
    if (error === null || !addIfAbsent(told, JSON.stringify(error))) {
      return [];
    }

    return { ...error, comment: errors[index]?.comment };
  });
}

/**
 * Prints what the edits made since its comments were reported did to each step
 * its comments name, the process ending as failed when they left an error.
 *
 * @throws {Error} When the server the comments came from does not answer, or no
 * browser starts for the steps to open.
 */
export async function checkEdit(folder: string): Promise<void> {
  const store = createCommentStore(resolve(folder));

  const [file, told, answers, reported] = await awaitAll([
    store.read(),
    store.readScope(),
    store.readAnswers(),
    store.readReported(),
  ]);

  const scope = reachedScope(folder, told);

  const { server } = scope;

  const comments = filter(listOpen(file, answers, reported), ({ id }) => {
    return reported?.comments[id] !== undefined;
  });

  const check = await askServer(server, routes.check, {
    body: map(comments, ({ id }) => id),
    patience,
  });

  if (!isEditCheck(check)) {
    throw new Error(`${server} answered no check`);
  }

  const { failures, thrown, pages, edited } = check;

  const states = scope.states === undefined
    ? null
    : createStateStore(scope.states);

  const left = failures.length > 0
    ? []
    : filter(comments, ({ id }) => {
        return !some(pages, ({ elements }) => toBoolean(elements[id]));
      });

  const placed = await awaitAll(
    map(left, async (comment) => {
      const kept = states && (await states.read(comment.id));

      return { comment, step: readStep(comment, file, kept, scope.privacy) };
    }),
  );

  const opened = groupSteps(
    flatMap(placed, ({ comment, step }) => {
      return step ? { comment, step } : [];
    }),
  );

  const browser = opened.length > 0 ? await launchBrowser() : null;

  try {
    const steps = browser ? await measureSteps(browser, opened) : [];

    const errors: readonly StepError[] = [
      ...failures,
      ...thrown,
      ...(await locateErrors(server, steps, thrown)),
    ];

    await print(
      writeCheck(
        {
          ...check,
          errors,
          steps,
        },
        {
          comments: fromEntries(
            map(comments, (comment) => {
              return [comment.id, readCommented(comment, file)] as const;
            }),
          ),
          edited: await readEditedProperties(edited),
          pathOf: (path) => {
            return shortenPath(path, process.cwd(), scope.folders).path;
          },
          room,
        },
      ),
    );

    if (errors.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await browser?.kill();
  }
}

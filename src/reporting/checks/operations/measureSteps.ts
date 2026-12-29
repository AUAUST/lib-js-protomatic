import { availableParallelism } from "node:os";
import { setTimeout as wait } from "node:timers/promises";

import { isError } from "@auaust/toolkit";
import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { ceil, min } from "@auaust/toolkit/math";
import { keys } from "@auaust/toolkit/object";
import { split } from "@auaust/toolkit/string";

import { readLasting, type OwnBrowser } from "#driving/driver";
import { composeStep } from "#driving/steps";
import { measurerKey } from "#exchange/constants";
import { readInjected, runInjected } from "#foundation/injections";
import { isPageMeasure } from "#reporting/checks/utils/isPageMeasure.ts";
import type { PageMeasure } from "#exchange";
import type { MeasuredStep, OpenedStep } from "#reporting/checks/types";

/**
 * How long a step may take to open and be measured.
 */
const patience = 15_000;

/**
 * How many steps are open at once, on a machine with twice the cores or more.
 */
const most = 6;

async function late(): Promise<never> {
  await wait(patience, undefined, { ref: false });

  throw new Error(`it took over ${patience / 1000} s`);
}

async function measureStep(
  browser: OwnBrowser,
  script: string,
  { step, elements }: OpenedStep,
): Promise<PageMeasure> {
  const context = await browser.openContext([script]);

  try {
    await runInjected(
      "restoreStep",
      await composeStep(step),
      await context.newPage(),
    );

    const [page] = context.pages();

    const measure = (
      page &&
      (await readLasting(page, (shown) => {
        return shown.evaluate(
          ([key, commented, privacy]) => {
            return Reflect.get(globalThis, key)(commented, privacy);
          },
          [measurerKey, elements, step.privacy] as const,
        );
      }))
    );

    if (!isPageMeasure(measure)) {
      throw new Error("its page told nothing");
    }

    return measure;
  } finally {
    context.close().catch(() => null);
  }
}

/**
 * Opens each step in `browser`, apart from the others, and measures its elements
 * on the page it stays on.
 */
export async function measureSteps(
  browser: OwnBrowser,
  steps: readonly OpenedStep[],
): Promise<readonly MeasuredStep[]> {
  const script = await readInjected("measureStep");

  const measured = new Map<OpenedStep, PageMeasure | string>();

  const left = [...steps];

  async function work(): Promise<void> {
    for (let next = left.shift(); next; next = left.shift()) {
      const measure = await Promise.race([
        measureStep(browser, script, next),
        late(),
      ]).catch((error: unknown) => {
        return split(isError(error) ? error.message : String(error), "\n")[0];
      });

      measured.set(next, measure ?? "its page did not open");
    }
  }

  const atOnce = min(most, ceil(availableParallelism() / 2));

  await awaitAll(map(steps.slice(0, atOnce), work));

  return map(steps, (opened) => {
    return {
      comments: keys(opened.elements),
      step: opened.step,
      measure: measured.get(opened) ?? "its page did not open",
    };
  });
}

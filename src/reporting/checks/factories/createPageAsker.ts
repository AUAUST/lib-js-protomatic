import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

import { checkEvents } from "#exchange/constants";
import { isPageMeasure } from "#reporting/checks/utils/isPageMeasure.ts";
import type { MeasureRequest, PageMeasure } from "#exchange";
import type { OpenPages, PageAsker } from "#reporting/checks/apis";

/**
 * How often a request is said again, for a page still loading.
 */
const interval = 200;

const patience = 5000;

export function createPageAsker(pages: OpenPages): PageAsker {
  const answers = new Map<string, PageMeasure[]>();

  function answer(id: string, measure: unknown): void {
    if (isPageMeasure(measure)) {
      answers.get(id)?.push(measure);
    }
  }

  async function askOnce(
    request: Omit<MeasureRequest, "id">,
  ): Promise<readonly PageMeasure[]> {
    const id = randomUUID();

    const received: PageMeasure[] = [];

    answers.set(id, received);

    const start = performance.now();

    let said = -interval;

    for (let elapsed = 0; elapsed < patience;) {
      const ready = pages.listReady();

      const isAnswered = received.length > 0 && received.length >= ready.length;

      if (
        isAnswered ||
        pages.isReloading() ||
        pages.isAbsent() ||
        (ready.length === 0 && pages.isBehind())
      ) {
        break;
      }

      if (elapsed - said >= interval) {
        said = elapsed;

        for (const client of ready) {
          client.send(checkEvents.measure, { id, ...request });
        }
      }

      await wait(20);

      elapsed = performance.now() - start;
    }

    answers.delete(id);

    return received;
  }

  async function ask(
    request: Omit<MeasureRequest, "id">,
    { isRenewing }: Parameters<PageAsker["ask"]>[1],
  ): Promise<readonly PageMeasure[]> {
    pages.pardon();

    for (;;) {
      do {
        if (isRenewing) {
          pages.renew();
        }

        await wait(20);
      } while (pages.isReloading());

      const measures = await askOnce(request);

      if (!pages.isReloading()) {
        return measures;
      }
    }
  }

  return {
    ask,
    answer,
  };
}

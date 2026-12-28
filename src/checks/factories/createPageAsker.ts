import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

import type { ViteDevServer } from "vite";

import { filter, first, some, toSorted } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { checkEvents } from "#checks/constants";
import { isPageMeasure } from "#checks/utils/isPageMeasure.ts";
import type { PageAsker } from "#checks/apis";
import type { MeasureRequest, PageMeasure } from "#checks/types";

/**
 * How often a request is said again, for a page still loading.
 */
const interval = 200;

const patience = 5000;

/**
 * How long a page may take to come back from a reload.
 */
const absence = 1500;

/**
 * How long other pages may take once one has answered in part.
 */
const grace = 400;

function countShown({ elements }: PageMeasure): number {
  return filter(values(elements), (element) => element !== null).length;
}

export function createPageAsker({
  environments,
  ws,
}: ViteDevServer): PageAsker {
  const answers = new Map<string, PageMeasure[]>();

  const present = new Set<object>();

  let left = -absence;

  ws.on(checkEvents.present, (_, client) => {
    if (present.has(client)) {
      return;
    }

    present.add(client);

    client.socket.on("close", () => {
      present.delete(client);
      left = performance.now();
    });
  });

  function isAbsent(): boolean {
    return present.size === 0 && performance.now() - left > absence;
  }

  function answer(id: string, measure: unknown): void {
    if (isPageMeasure(measure)) {
      answers.get(id)?.push(measure);
    }
  }

  async function ask(
    request: Omit<MeasureRequest, "id">,
  ): Promise<PageMeasure | null> {
    const id = randomUUID();

    const received: PageMeasure[] = [];

    answers.set(id, received);

    const start = performance.now();

    let answered = 0;

    let said = -interval;

    for (let elapsed = 0; elapsed < patience;) {
      const isShown = (
        request.expected.length > 0 &&
        some(received, (measure) => {
          return countShown(measure) >= request.expected.length;
        })
      );

      if (isShown || (received.length > 0 && received.length >= present.size)) {
        break;
      }

      answered ||= received.length > 0 ? elapsed : 0;

      const isLate = answered > 0 && elapsed - answered > grace;

      if (isLate || isAbsent()) {
        break;
      }

      if (elapsed - said >= interval) {
        said = elapsed;
        environments.client.hot.send(checkEvents.measure, { id, ...request });
      }

      await wait(20);

      elapsed = performance.now() - start;
    }

    answers.delete(id);

    return (
      first(
        toSorted(received, (one, other) => {
          return countShown(other) - countShown(one);
        }),
      ) ?? null
    );
  }

  return { ask, answer };
}

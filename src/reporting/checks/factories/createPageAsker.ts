import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

import type { ViteDevServer, WebSocketClient } from "vite";

import { isPlainObject, isString } from "@auaust/toolkit";
import { filter, first, flatMap, some, toSorted } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { isReloaded, type MeasureRequest, type PageMeasure } from "#exchange";
import { checkEvents } from "#exchange/constants";
import { isPageMeasure } from "#reporting/checks/utils/isPageMeasure.ts";
import type { PageAsker } from "#reporting/checks/apis";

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

/**
 * How long after an edit a page may take to reload.
 */
const delay = 5000;

interface OpenPage {
  page: string;
  /**
   * When it was last to reload, `null` when it is as its files stand.
   */
  outdated: number | null;
}

function countShown({ elements }: PageMeasure): number {
  return filter(values(elements), (element) => element !== null).length;
}

/**
 * Whether one page shows all the elements expected, when any is.
 */
function areAllShown(
  measures: readonly PageMeasure[],
  { expected }: Pick<MeasureRequest, "expected">,
): boolean {
  return (
    expected.length > 0 &&
    some(measures, (measure) => countShown(measure) >= expected.length)
  );
}

export function createPageAsker({
  config: { base },
  ws,
}: ViteDevServer): PageAsker {
  const answers = new Map<string, PageMeasure[]>();

  const present = new Map<WebSocketClient, OpenPage>();

  let left = -absence;

  function forget(_: unknown, client: WebSocketClient): void {
    if (present.delete(client)) {
      left = performance.now();
    }
  }

  ws.on(checkEvents.present, (data: unknown, client) => {
    if (present.has(client)) {
      return;
    }

    present.set(client, {
      page: isPlainObject(data) && isString(data.page) ? data.page : "",
      outdated: null,
    });
  });

  ws.on(checkEvents.absent, forget);

  ws.on("vite:client:disconnect", forget);

  function isAbsent(): boolean {
    return present.size === 0 && performance.now() - left > absence;
  }

  function expectReload(path: string | undefined): void {
    for (const open of present.values()) {
      if (isReloaded(open.page, path, base)) {
        open.outdated = performance.now();
      }
    }
  }

  function isBehind(): boolean {
    return some([...present.values()], ({ outdated }) => outdated !== null);
  }

  function isReloading(): boolean {
    return some([...present.values()], ({ outdated }) => {
      return outdated !== null && performance.now() - outdated < delay;
    });
  }

  function listReady(): readonly WebSocketClient[] {
    return flatMap([...present], ([client, { outdated }]) => {
      return outdated === null ? client : [];
    });
  }

  function answer(id: string, measure: unknown): void {
    if (isPageMeasure(measure)) {
      answers.get(id)?.push(measure);
    }
  }

  async function askOnce(
    request: Omit<MeasureRequest, "id">,
  ): Promise<PageMeasure | null> {
    const id = randomUUID();

    const received: PageMeasure[] = [];

    answers.set(id, received);

    const start = performance.now();

    let answered = 0;

    let said = -interval;

    for (let elapsed = 0; elapsed < patience;) {
      const ready = listReady();

      if (
        areAllShown(received, request) ||
        (received.length > 0 && received.length >= ready.length)
      ) {
        break;
      }

      answered ||= received.length > 0 ? elapsed : 0;

      const isLate = answered > 0 && elapsed - answered > grace;

      if (
        isLate ||
        isReloading() ||
        isAbsent() ||
        (ready.length === 0 && isBehind())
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

    return (
      first(
        toSorted(received, (one, other) => {
          return countShown(other) - countShown(one);
        }),
      ) ?? null
    );
  }

  async function ask(
    request: Omit<MeasureRequest, "id">,
  ): Promise<PageMeasure | null> {
    for (;;) {
      while (isReloading()) {
        await wait(20);
      }

      const measure = await askOnce(request);

      if (!isReloading()) {
        return measure;
      }
    }
  }

  return {
    ask,
    answer,
    expectReload,
    isBehind,
  };
}

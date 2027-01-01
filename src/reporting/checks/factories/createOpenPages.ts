import { setTimeout as wait } from "node:timers/promises";

import type { ViteDevServer, WebSocketClient } from "vite";

import { isPlainObject, isString } from "@auaust/toolkit";
import { filter, flatMap, map, some, sort } from "@auaust/toolkit/array";
import { max, min } from "@auaust/toolkit/math";

import { isReloaded } from "#exchange";
import { checkEvents } from "#exchange/constants";
import type { OpenPages } from "#reporting/checks/apis";
import type { Reloading } from "#reporting/checks/types";

/**
 * How long a page that left may take to come back when it told no reload.
 */
const absence = 1500;

/**
 * How long after it was to reload a page that left for it may take to come back,
 * on a phone or from a slow server.
 */
const returning = 10_000;

/**
 * How long after an edit a page may take to reload.
 */
const delay = 5000;

/**
 * How long a reload the server announced may be held back before the page
 * is asked for it.
 */
const hold = 2500;

interface OpenPage {
  page: string;
  /**
   * When it was last to reload, `null` when nothing told it to.
   */
  outdated: number | null;
  /**
   * Whether an edit the server told nothing of may have left it stale.
   */
  isSuspected: boolean;
  /**
   * Whether it was asked itself for the reload it is to do.
   */
  isAsked: boolean;
  /**
   * Whether it told that it leaves to reload, rather than closed.
   */
  isLeaving: boolean;
}

export function createOpenPages({
  config: { base },
  ws,
}: ViteDevServer): OpenPages {
  const present = new Map<WebSocketClient, OpenPage>();

  let left = -absence;

  /**
   * Until when each page that left with a reload to do is waited for.
   */
  const awaited: number[] = [];

  function isAwaited(until: number): boolean {
    return performance.now() < until;
  }

  function forget(_: unknown, client: WebSocketClient): void {
    const open = present.get(client);

    if (!open) {
      return;
    }

    present.delete(client);
    left = performance.now();

    if (open.outdated === null) {
      return;
    }

    awaited.push(
      max(left + absence, open.isLeaving ? open.outdated + returning : 0),
    );
  }

  ws.on(checkEvents.leave, (_: unknown, client) => {
    const open = present.get(client);

    if (open) {
      open.isLeaving = true;
    }
  });

  ws.on(checkEvents.present, (data: unknown, client) => {
    if (present.has(client)) {
      return;
    }

    sort(awaited, (one, other) => one - other);
    awaited.pop();

    present.set(client, {
      page: isPlainObject(data) && isString(data.page) ? data.page : "",
      outdated: null,
      isSuspected: false,
      isAsked: false,
      isLeaving: false,
    });
  });

  ws.on(checkEvents.absent, forget);

  ws.on("vite:client:disconnect", forget);

  function isAbsent(): boolean {
    return present.size === 0 && performance.now() - left > absence;
  }

  function expectReload(path: string | undefined): void {
    for (const open of present.values()) {
      if (!isReloaded(open.page, path, base)) {
        continue;
      }

      open.outdated = performance.now();
      open.isAsked = false;
    }
  }

  function suspect(): void {
    for (const open of present.values()) {
      open.isSuspected = true;
    }
  }

  function askReload(client: WebSocketClient, open: OpenPage): void {
    open.outdated = performance.now();
    open.isAsked = true;
    client.send(checkEvents.reload);
  }

  /**
   * Asks the pages left stale to reload, one the server told to only
   * once that is late.
   */
  function renew(): void {
    for (const [client, open] of present) {
      const isStale = open.outdated === null
        ? open.isSuspected
        : performance.now() - open.outdated > hold;

      if (isStale && !open.isAsked) {
        askReload(client, open);
      }
    }
  }

  function isBehind(): boolean {
    return some([...present.values()], ({ outdated }) => outdated !== null);
  }

  function isReloading(): boolean {
    return (
      some([...present.values()], ({ outdated }) => {
        return outdated !== null && performance.now() - outdated < delay;
      }) || some(awaited, isAwaited)
    );
  }

  function listReady(): readonly WebSocketClient[] {
    return flatMap([...present], ([client, { outdated }]) => {
      return outdated === null ? client : [];
    });
  }

  function pardon(): void {
    for (const open of present.values()) {
      open.isAsked = false;
    }
  }

  async function reload(): Promise<Reloading> {
    const before = [...present];

    for (const [client, open] of before) {
      askReload(client, open);
    }

    while (isReloading()) {
      await wait(20);
    }

    const earlier = new Set(map(before, ([client]) => client));

    const back = filter([...present.keys()], (client) => !earlier.has(client));

    return {
      asked: before.length,
      reloaded: min(before.length, back.length),
    };
  }

  return {
    expectReload,
    suspect,
    pardon,
    renew,
    reload,
    listReady,
    isBehind,
    isReloading,
    isAbsent,
  };
}

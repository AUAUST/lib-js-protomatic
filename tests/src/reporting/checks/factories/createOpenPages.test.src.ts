import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { ViteDevServer } from "vite";

import { checkEvents } from "#exchange/constants";
import { createOpenPages } from "#reporting/checks/factories/createOpenPages.ts";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function openPages() {
  const heard = new Map<string, (data: unknown, client: unknown) => void>();

  const server = {
    config: {
      base: "/",
    },
    ws: {
      on: (name: string, hear: (data: unknown, client: unknown) => void) => {
        heard.set(name, hear);
      },
    },
  } as unknown as ViteDevServer;

  const pages = createOpenPages(server);

  function arrive() {
    const client = { send: vi.fn() };

    heard.get(checkEvents.present)?.({ page: "/" }, client);

    return client;
  }

  function leave(client: unknown, isReloading = false) {
    if (isReloading) {
      heard.get(checkEvents.leave)?.(undefined, client);
    }

    heard.get(checkEvents.absent)?.(undefined, client);
  }

  return {
    pages,
    arrive,
    leave,
  };
}

test("a page that never leaves when asked to reload is left out, then asked again", () => {
  const { pages, arrive } = openPages();

  const client = arrive();

  pages.suspect();
  pages.renew();
  pages.renew();

  expect(client.send).toHaveBeenCalledExactlyOnceWith(checkEvents.reload);

  vi.advanceTimersByTime(5000);

  expect(pages.isReloading()).toBe(false);
  expect(pages.isBehind()).toBe(true);
  expect(pages.listReady()).toEqual([]);

  pages.pardon();
  pages.renew();

  expect(client.send).toHaveBeenCalledTimes(2);
});

test("a page closed as it reloads does not hold back one that is back", () => {
  const { pages, arrive, leave } = openPages();

  const closed = arrive();

  const slow = arrive();

  pages.expectReload(undefined);
  leave(closed);
  vi.advanceTimersByTime(1500);
  leave(slow);

  expect(pages.isReloading()).toBe(true);

  arrive();

  expect(pages.isReloading()).toBe(false);
});

test("a page that left to reload is waited for longer than one closed", () => {
  const { pages, arrive, leave } = openPages();

  const closed = arrive();

  pages.expectReload(undefined);
  leave(closed);
  vi.advanceTimersByTime(1500);

  expect(pages.isReloading()).toBe(false);

  const slow = arrive();

  const other = arrive();

  pages.expectReload(undefined);
  leave(slow, true);
  leave(other);
  vi.advanceTimersByTime(1000);

  arrive();
  vi.advanceTimersByTime(500);

  expect(pages.isReloading()).toBe(false);

  const lost = arrive();

  pages.expectReload(undefined);
  leave(lost, true);
  vi.advanceTimersByTime(9999);

  expect(pages.isReloading()).toBe(true);

  vi.advanceTimersByTime(1);

  expect(pages.isReloading()).toBe(false);
});

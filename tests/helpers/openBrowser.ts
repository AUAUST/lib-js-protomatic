import { createRequire } from "node:module";
import { setTimeout as wait } from "node:timers/promises";

import { first, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { launchLimit } from "#tests/constants.ts";
import { takeStep } from "#tests/helpers/takeStep.ts";

interface Session {
  send(
    method: "Target.getTargetInfo",
    params: object,
  ): Promise<{ targetInfo: { browserContextId: string } }>;
  send(method: string, params: object): Promise<unknown>;
}

interface Context {
  pages(): readonly Page[];
  newPage(): Promise<Page>;
  waitForEvent(name: "page"): Promise<Page>;
  newCDPSession(page: Page): Promise<Session>;
}

interface Page {
  url(): string;
  context(): Context;
  evaluate<Result>(expression: string): Promise<Result>;
  close(): Promise<void>;
}

/**
 * What the tests use of Playwright, whose own types need those of a page, which
 * the built package is checked without.
 */
interface Playwright {
  chromium: {
    launchServer(options: object): Promise<{
      wsEndpoint(): string;
      kill(): Promise<void>;
    }>;
    connect(address: string): Promise<{
      newContext(options: object): Promise<Context>;
    }>;
  };
}

interface PressOptions {
  key?: string;
  alt?: boolean;
  ctrl?: boolean;
  /**
   * What the key types, nothing when empty.
   */
  text?: string;
}

async function control(page: Page) {
  const session = await page.context().newCDPSession(page);

  function call(method: string, params: object = {}): Promise<unknown> {
    return takeStep(
      `${method} ${JSON.stringify(params)}`,
      session.send(method, params),
    );
  }

  function evaluate<Result>(expression: string): Promise<Result> {
    return takeStep(expression, page.evaluate<Result>(expression));
  }

  function centerOf(expression: string): Promise<{ x: number; y: number }> {
    return evaluate(
      `(async () => { await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); const r = (${expression}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`,
    );
  }

  async function point(expression: string): Promise<void> {
    await call("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      ...(await centerOf(expression)),
    });
  }

  async function mouse(
    type: string,
    place: { x: number; y: number },
    button = "left",
  ): Promise<void> {
    await call("Input.dispatchMouseEvent", {
      type,
      ...place,
      button,
      clickCount: 1,
    });
  }

  async function click(expression: string, button = "left"): Promise<void> {
    await point(expression);

    const center = await centerOf(expression);

    await mouse("mousePressed", center, button);

    await mouse("mouseReleased", center, button);
  }

  async function drag(
    expression: string,
    by: { x: number; y: number },
  ): Promise<void> {
    const { x, y } = await centerOf(expression);

    const end = { x: x + by.x, y: y + by.y };

    await mouse("mousePressed", { x, y });

    await mouse("mouseMoved", end);

    await mouse("mouseReleased", end);
  }

  async function tap(expression: string): Promise<void> {
    const center = await centerOf(expression);

    await call("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [center],
    });

    await call("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }

  /**
   * Moves a finger up, nothing scrolling on once it leaves. Chrome's own scroll
   * goes through its window on Linux, which may be too small for that place.
   */
  async function swipe(expression: string, distance: number): Promise<void> {
    const { x, y } = await centerOf(expression);

    const steps = 5;

    for (let step = 0; step <= steps; step += 1) {
      await call("Input.dispatchTouchEvent", {
        type: step === 0 ? "touchStart" : "touchMove",
        touchPoints: [{ x, y: y - (distance * step) / steps }],
      });
    }

    await wait(100);

    await call("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }

  async function press(
    code: string,
    { key = code, alt = false, ctrl = false, text = "" }: PressOptions = {},
  ): Promise<void> {
    for (const type of [text ? "keyDown" : "rawKeyDown", "keyUp"]) {
      await call("Input.dispatchKeyEvent", {
        type,
        code,
        key,
        ...(type === "keyDown" && { text }),
        windowsVirtualKeyCode: { Escape: 27, Enter: 13 }[code] ?? 0,
        modifiers: (alt ? 1 : 0) + (ctrl ? 2 : 0),
      });
    }
  }

  return {
    call,
    evaluate,
    point,
    click,
    drag,
    centerOf,
    tap,
    swipe,
    press,
    close: () => takeStep("closing the page", page.close()),
  };
}

/**
 * Opens each page in a window of its own, as Chrome on Linux draws a tab behind
 * another once a second only, each gesture there waiting for frames.
 */
async function openWindow(context: Context): Promise<Page> {
  const beside = first(context.pages());

  if (beside === undefined) {
    return context.newPage();
  }

  const session = await context.newCDPSession(beside);

  const { targetInfo } = await session.send("Target.getTargetInfo", {});

  const [page] = await awaitAll([
    context.waitForEvent("page"),
    session.send("Target.createTarget", {
      url: "about:blank",
      browserContextId: targetInfo.browserContextId,
      newWindow: true,
    }),
  ]);

  return page;
}

/**
 * Opens Chrome and reaches it, leaving none running when either is stuck.
 */
async function launch() {
  const {
    chromium,
  }: Playwright = createRequire(import.meta.url)("playwright-core");

  const path = process.env.CHROME_PATH;

  const server = await chromium.launchServer({
    ...(path === undefined ? { channel: "chrome" } : { executablePath: path }),
    args: ["--disable-features=OverlayScrollbar"],
    ignoreDefaultArgs: ["--hide-scrollbars", "--disable-back-forward-cache"],
    timeout: launchLimit,
  });

  async function reach(): Promise<Context> {
    const browser = await chromium.connect(server.wsEndpoint());

    return browser.newContext({
      ignoreHTTPSErrors: true,
      viewport: null,
    });
  }

  try {
    return { server, context: await takeStep("reaching Chrome", reach()) };
  } catch (error) {
    await server.kill();

    throw error;
  }
}

/**
 * A launch that works takes under a second, so one past its limit is stuck,
 * which another is not.
 */
export async function openBrowser() {
  const { server, context } = await launch().catch(launch);

  return {
    openPage: async () => control(await openWindow(context)),
    addresses: () => map(context.pages(), (page) => page.url()),
    /**
     * Killed, as Chrome takes about 5 s to close by itself.
     */
    close: () => server.kill(),
  };
}

import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

const installed: Partial<Record<NodeJS.Platform, string>> = {
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  linux: "/usr/bin/google-chrome",
};

interface Answer {
  result: never;
  error?: { message: string };
}

interface PressOptions {
  key?: string;
  alt?: boolean;
  /**
   * What the key types, nothing when empty.
   */
  text?: string;
}

interface Evaluation<Result> {
  result: { value: Result };
  exceptionDetails?: { exception?: { description?: string } };
}

async function connect(address: string) {
  const socket = new WebSocket(address);

  const answers = new Map<number, (message: Answer) => void>();

  let last = 0;

  await new Promise((resolve) => {
    socket.addEventListener("open", resolve, { once: true });
  });

  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);

    answers.get(message.id)?.(message);
  });

  function call<Result>(method: string, params: object = {}): Promise<Result> {
    last += 1;

    const id = last;

    socket.send(
      JSON.stringify({
        id,
        method,
        params,
      }),
    );

    return new Promise((resolve, reject) => {
      answers.set(id, ({ result, error }) => {
        if (error) {
          reject(new Error(error.message));
        } else {
          resolve(result);
        }
      });
    });
  }

  async function evaluate<Result>(expression: string): Promise<Result> {
    const {
      result,
      exceptionDetails,
    } = await call<Evaluation<Result>>("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });

    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description);
    }

    return result.value;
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
  ): Promise<void> {
    await call("Input.dispatchMouseEvent", {
      type,
      ...place,
      button: "left",
      clickCount: 1,
    });
  }

  async function click(expression: string): Promise<void> {
    await point(expression);

    const center = await centerOf(expression);

    await mouse("mousePressed", center);

    await mouse("mouseReleased", center);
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

  async function press(
    code: string,
    { key = code, alt = false, text = "" }: PressOptions = {},
  ): Promise<void> {
    for (const type of [text ? "keyDown" : "rawKeyDown", "keyUp"]) {
      await call("Input.dispatchKeyEvent", {
        type,
        code,
        key,
        ...(type === "keyDown" && { text }),
        windowsVirtualKeyCode: { Escape: 27, Enter: 13 }[code] ?? 0,
        modifiers: alt ? 1 : 0,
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
    press,
    async close() {
      await call("Page.close");

      socket.close();
    },
  };
}

export async function openBrowser() {
  const path = process.env.CHROME_PATH ?? installed[process.platform];

  if (path === undefined) {
    throw new Error("Set CHROME_PATH to a Chrome executable");
  }

  const profile = await mkdtemp(join(tmpdir(), "protomatic-chrome-"));

  const chrome = spawn(
    path,
    [
      "--headless=new",
      "--remote-debugging-port=0",
      "--ignore-certificate-errors",
      "--no-first-run",
      "--disable-features=OverlayScrollbar",
      "--no-sandbox",
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );

  const closed = new Promise((resolve) => {
    chrome.once("exit", resolve);
  });

  let address = "";

  for await (const line of createInterface({ input: chrome.stderr })) {
    address = /ws:\/\/\S+/u.exec(line)?.[0] ?? "";

    if (address) {
      break;
    }
  }

  const endpoint = new URL("/json/new", address.replace("ws", "http"));

  async function openPage() {
    const response = await fetch(endpoint, { method: "PUT" });

    const { webSocketDebuggerUrl } = (await response.json()) as {
      webSocketDebuggerUrl: string;
    };

    return connect(webSocketDebuggerUrl);
  }

  async function close(): Promise<void> {
    chrome.kill();

    await closed;

    await rm(profile, {
      recursive: true,
      force: true,
      maxRetries: 5,
    });
  }

  return { openPage, close };
}

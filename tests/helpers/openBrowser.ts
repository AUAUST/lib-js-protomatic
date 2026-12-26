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

  async function click(expression: string): Promise<void> {
    const { x, y } = await evaluate<{ x: number; y: number }>(
      `(async () => { await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))); const r = (${expression}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`,
    );

    for (const type of ["mousePressed", "mouseReleased"]) {
      await call("Input.dispatchMouseEvent", {
        type,
        x,
        y,
        button: "left",
        clickCount: 1,
      });
    }
  }

  return {
    call,
    evaluate,
    click,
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
      "--no-sandbox",
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );

  const closed = new Promise((resolve) => {
    chrome.once("close", resolve);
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

    await rm(profile, { recursive: true, force: true });
  }

  return { openPage, close };
}

import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { join } from "node:path";
import type { AddressInfo } from "node:net";

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  test,
  vi,
} from "vitest";

import { openBrowser } from "#tests/helpers/openBrowser.ts";
import { startProject } from "#tests/helpers/startProject.ts";

let browser: Awaited<ReturnType<typeof openBrowser>>;

let page: Awaited<ReturnType<typeof browser.openPage>>;

let project: Awaited<ReturnType<typeof startProject>>;

beforeAll(async () => {
  browser = await openBrowser();
});

afterAll(() => browser.close());

beforeEach(async () => {
  project = await startProject({
    server: {
      cors: {},
    },
  });

  page = await browser.openPage();
});

afterEach(async () => {
  await page.close();

  await project.stop();
});

const layer = "document.querySelector('protomatic-layer')";

const status = `${layer}?.shadowRoot.querySelector('[role=status]')?.textContent`;

const button = `${layer}.shadowRoot.querySelector('button')`;

async function open(address: string): Promise<void> {
  await page.call("Page.navigate", { url: address });

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("0 comments");
  });
}

async function send(): Promise<void> {
  await page.click(button);

  await vi.waitFor(async () => {
    expect(await page.evaluate(`${button}.textContent`)).toBe("Sent");
  });

  expect(
    JSON.parse(await readFile(join(project.folder, "sent.json"), "utf-8")),
  ).toHaveProperty("at");
}

test("a page Vite serves holds the layer once and sends", async () => {
  await open(project.address);

  expect(
    await page.evaluate("document.querySelectorAll('protomatic-layer').length"),
  ).toBe(1);

  await send();
});

test("the layer outlives a replaced body and works inside a modal dialog", async () => {
  await open(project.address);

  await page.evaluate(`(() => {
    const body = document.createElement("body");
    body.innerHTML = "<dialog style='transform: scale(.5)' onclick='window.reached = true'>Open</dialog>";
    document.body.replaceWith(body);
    body.querySelector("dialog").showModal();
  })()`);

  await send();

  expect(await page.evaluate("window.reached")).toBeUndefined();

  await page.evaluate(`document.querySelector("dialog").remove()`);

  expect(await page.evaluate(`${layer}.parentElement.localName`)).toBe("html");
});

test("a page from another origin loads the layer with Vite's client", async () => {
  const pages = createServer((_, response) => {
    response.setHeader("Content-Type", "text/html");

    response.end(
      `<!doctype html><style>:not(html) { display: none !important }</style><script type="module" src="${project.address}@vite/client"></script>`,
    );
  });

  await new Promise<void>((resolve) => {
    pages.listen(0, resolve);
  });

  const { port } = pages.address() as AddressInfo;

  await open(`http://localhost:${port}/`);

  await send();

  pages.closeAllConnections();
  pages.close();
});

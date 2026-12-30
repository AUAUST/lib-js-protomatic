import { execFile } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { createServer, type ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import type { AddressInfo } from "node:net";

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  onTestFinished,
  test,
  vi,
} from "vitest";
import type { Plugin } from "vite";

import { isPlainObject, sleep } from "@auaust/toolkit";
import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { hypot, max } from "@auaust/toolkit/math";
import { endsWith, includes, raw, repeat, split } from "@auaust/toolkit/string";

import { closingLimit, longLimit, openingLimit } from "#tests/constants.ts";
import { openBrowser } from "#tests/helpers/openBrowser.ts";
import { startProject } from "#tests/helpers/startProject.ts";

const shop = `<!doctype html>
<title>Shop</title>
<link rel="stylesheet" href="/shop.css">
<h1>Families</h1>
<ul></ul>
<p><a href="/away">Read more</a> <button disabled>Sold out</button></p>
<price-tag></price-tag>
<dialog><button>Close</button></dialog>
<script>
  window.reached = [];
  function draw(names) {
    document.querySelector("ul").innerHTML = names
      .map((name) => "<li><span>" + name + "</span> <button>Buy</button></li>")
      .join("");
  }
  draw(["Citadel", "Arzier", "Plasma"]);
  customElements.define("price-tag", class extends HTMLElement {
    connectedCallback() {
      this.attachShadow({ mode: "open" }).innerHTML = "<b>CHF 60</b>";
    }
  });
  for (const type of ["click", "keydown", "keyup", "pointerdown"]) {
    document.addEventListener(type, () => window.reached.push(type), type.startsWith("key"));
  }
</script>`;

const styles = `* { box-sizing: border-box; }
ul {
  --gap: 12px;
  padding: 0;

  & > li {
    padding: var(--gap);
  }
}
@media (width > 1px) {
  ul > li { color: teal; }
}
@media (width < 1px) {
  ul > li { color: red; }
}
`;

const run = promisify(execFile);

let browser: Awaited<ReturnType<typeof openBrowser>>;

let page: Awaited<ReturnType<typeof browser.openPage>>;

let project: Awaited<ReturnType<typeof startProject>>;

beforeAll(async () => {
  browser = await openBrowser();
}, openingLimit);

afterAll(() => browser.close());

beforeEach(async () => {
  project = await startProject({
    page: shop,
    privateStorage: ["token", "shop.auth.*"],
    files: {
      "shop.css": styles,
    },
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

function buttonNamed(name: string): string {
  return `[...document.querySelector('protomatic-layer').shadowRoot.querySelectorAll('button, a')].find((button) => (button.ariaLabel ?? button.firstChild.data) === '${name}')`;
}

const layer = "document.querySelector('protomatic-layer')";

const handle = `${layer}.shadowRoot.querySelector('.handle')`;

const status = `${layer}?.shadowRoot.querySelector('.handle')?.title.replace('Protomatic: ', '').replace(/, variant .*/u, '')`;

const isPicking = `${layer}.shadowRoot.querySelector('.handle').classList.contains('busy')`;

const bar = `${layer}.shadowRoot.querySelector('.menu.row')`;

const nested = `${layer}.shadowRoot.querySelector('.menu:not(.row)')`;

const outline = `[...${layer}.shadowRoot.querySelectorAll('.outline')].find((box) => !box.hidden)`;

const outlined = `${outline}?.textContent`;

function field(name: string): string {
  return `[...${layer}.shadowRoot.querySelectorAll('.editor:not([hidden]) label')].find((label) => label.textContent === '${name}')?.querySelector('textarea')`;
}

const draft = `${layer}.shadowRoot.querySelector('.draft textarea')`;

const isDrafting = `${draft} !== null && ${layer}.shadowRoot.activeElement === ${draft}`;

const outcome = `${layer}.shadowRoot.querySelector('.outcome:not([hidden])')?.textContent`;

const editor = `${layer}.shadowRoot.querySelector('.editor:not([hidden])')`;

async function readComments() {
  const file = await readFile(join(project.folder, "comments.json"), "utf-8");

  return JSON.parse(file).comments;
}

function checkEdit() {
  return run(process.execPath, [
    resolve("dist/bin/protomatic.mjs"),
    "check",
    project.folder,
  ]);
}

function answer(ids: readonly string[], state = "done", note = "") {
  return run(process.execPath, [
    resolve("dist/bin/protomatic.mjs"),
    "answer",
    project.folder,
    ...ids,
    `--state=${state}`,
    `--note=${note}`,
  ]);
}

/**
 * Runs the commands of an agent working in `folder`.
 */
function runIn(folder: string) {
  return (...parameters: readonly string[]) => {
    return run(
      process.execPath,
      [resolve("dist/bin/protomatic.mjs"), ...parameters],
      { cwd: folder },
    );
  };
}

function waitForSend(signal?: AbortSignal) {
  return run(
    process.execPath,
    [resolve("dist/bin/protomatic.mjs"), "wait", project.folder],
    { signal },
  );
}

function printOpen(folder = project.folder) {
  return run(process.execPath, [
    resolve("dist/bin/protomatic.mjs"),
    "comments",
    folder,
  ]);
}

async function openBar(): Promise<void> {
  if (await page.evaluate(`${buttonNamed("Pick")} === undefined`)) {
    await page.click(handle);
  }
}

/**
 * Presses what the bar holds under "⋯".
 */
async function choose(name: string): Promise<void> {
  await openBar();

  await page.point(buttonNamed("More"));

  await page.click(buttonNamed(name));
}

async function pick(): Promise<void> {
  await openBar();

  await page.click(buttonNamed("Pick"));
}

async function toggleList(): Promise<void> {
  await choose(await page.evaluate(status));
}

async function comment(element: string, text: string): Promise<void> {
  await pick();

  await page.click(element);

  await page.click(buttonNamed("Comment"));

  await page.call("Input.insertText", { text });
}

/**
 * Rolls the wheel by `deltaY`, `at` being when, in milliseconds.
 */
async function roll(
  place: { x: number; y: number },
  deltaY: number,
  { alt = false, at }: { alt?: boolean; at: number },
): Promise<void> {
  await page.call("Input.dispatchMouseEvent", {
    type: "mouseWheel",
    ...place,
    deltaX: 0,
    deltaY,
    modifiers: alt ? 1 : 0,
    timestamp: at / 1000,
  });
}

async function redraw(names: readonly string[]): Promise<void> {
  await page.evaluate(`draw(${JSON.stringify(names)})`);
}

async function reload(): Promise<void> {
  await page.evaluate("window.isLeaving = true");

  await page.call("Page.reload");

  await vi.waitFor(async () => {
    expect(
      await page.evaluate(
        "document.readyState === 'complete' && !window.isLeaving",
      ),
    ).toBe(true);
  });
}

async function open(address: string): Promise<void> {
  await page.call("Page.navigate", { url: address });

  await vi.waitFor(async () => {
    expect(await page.evaluate("document.readyState")).toBe("complete");

    expect(await page.evaluate(status)).toBe("0 comments");
  });
}

async function send(): Promise<void> {
  await openBar();

  await page.click(
    `[...${bar}.querySelectorAll("button")].find((button) => button.textContent.startsWith("Send "))`,
  );

  await vi.waitFor(async () => {
    expect(await page.evaluate(outcome)).toMatch(/^✓ Sent at .+ saved$/u);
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

  await comment("document.querySelector('h1')", "Larger");

  await send();

  expect(await page.evaluate(`${buttonNamed("Send")}.disabled`)).toBe(true);
});

test("the layer tells the version and the commit it was built from", async () => {
  await open(project.address);

  expect(await page.evaluate(`JSON.parse(${layer}.dataset.build)`)).toEqual({
    version: expect.stringMatching(/^\d+\.\d+\.\d+/u),
    code: {
      commit: expect.stringMatching(/^[0-9a-f]{40}$/u),
      changed: expect.any(Boolean),
    },
  });
});

test("the layer outlives a replaced body and works inside a modal dialog", async () => {
  await open(project.address);

  await page.evaluate(`(() => {
    const body = document.createElement("body");
    body.innerHTML = "<dialog style='transform: scale(.5)'>Open</dialog>";
    document.body.replaceWith(body);
    body.querySelector("dialog").showModal();
  })()`);

  await comment("document.querySelector('dialog')", "Close it");

  await send();

  expect(await page.evaluate("window.reached")).toEqual([]);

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

  await openBar();

  await page.click(buttonNamed("Page"));

  await page.call("Input.insertText", { text: "Empty" });

  await send();

  pages.closeAllConnections();
  pages.close();
});

test("an element is picked by pointer, whatever it is, without the page reacting", async () => {
  await open(project.address);

  for (const [element, name] of [
    ["document.querySelector('a')", "a “Read more”"],
    ["document.querySelector('p button')", "button “Sold out”"],
    [
      "document.querySelector('price-tag').shadowRoot.querySelector('b')",
      "b “CHF 60”",
    ],
  ] as const) {
    await pick();

    await page.click(element);

    expect(await page.evaluate(outlined)).toBe(name);
  }

  expect(await page.evaluate("location.pathname")).toBe("/");
  expect(await page.evaluate("window.reached")).toEqual([]);
});

test("keys pick, and Escape leaves the page's dialog open", async () => {
  await open(project.address);

  await page.evaluate("document.querySelector('dialog').showModal()");

  await page.press("KeyC", { key: "ç", alt: true });

  await page.point("document.querySelector('dialog button')");

  expect(await page.evaluate(outlined)).toBe("button “Close”");

  await page.press("ArrowUp");

  await page.press("Enter");

  expect(await page.evaluate(outlined)).toBe("dialog “Close”");

  await page.press("Escape");

  await page.press("KeyC", { key: "ç", alt: true });

  await page.press("Escape");

  expect(await page.evaluate("document.querySelector('dialog').open")).toBe(
    true,
  );

  expect(await page.evaluate("window.reached")).toEqual([]);
});

test("Alt and the wheel pick the layer, one a notch or a swipe, and the wheel alone scrolls", async () => {
  await open(project.address);

  await page.evaluate("document.body.style.height = '4000px'");

  const target = "document.querySelector('li span')";

  await pick();

  await page.point(target);

  const place = await page.centerOf(target);

  const start = Date.now();

  const deepest = await page.evaluate(outlined);

  expect(deepest).toContain("span");

  await roll(place, -100, { alt: true, at: start });

  expect(await page.evaluate(outlined)).toContain("li");

  await roll(place, -100, { alt: true, at: start + 100 });

  expect(await page.evaluate(outlined)).toContain("ul");

  await roll(place, 100, { alt: true, at: start + 200 });

  expect(await page.evaluate(outlined)).toContain("li");

  for (const [index, delta] of [
    4, 0, 30, 90, 60, 40, 20, 9, 3, 0, 1,
  ].entries()) {
    await roll(place, -delta, { alt: true, at: start + 400 + index * 16 });
  }

  expect(await page.evaluate(outlined)).toContain("ul");

  await roll(place, 100, { alt: true, at: start + 800 });

  expect(await page.evaluate("scrollY")).toBe(0);

  await page.call("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: place.x + 1,
    y: place.y,
  });

  expect(await page.evaluate(outlined)).toContain("li");

  await page.click(target);

  await page.click(buttonNamed("Comment"));

  expect(await page.evaluate(`${editor}.ariaLabel`)).toContain("li");

  await page.press("Escape");

  await pick();

  await roll(place, 300, { at: start + 2000 });

  await vi.waitFor(async () => {
    expect(await page.evaluate("scrollY")).toBe(300);

    expect(await page.evaluate(outlined)).toContain("body");
  });

  await page.press("Escape");

  await page.press("KeyC", { alt: true });

  await page.press("ArrowDown");

  const chosen = await page.evaluate(outlined);

  for (const type of ["mousePressed", "mouseReleased"]) {
    await page.call("Input.dispatchMouseEvent", {
      type,
      ...place,
      button: "left",
      clickCount: 1,
    });
  }

  expect(chosen).toContain("h1");

  await page.click(buttonNamed("Comment"));

  expect(await page.evaluate(`${editor}.ariaLabel`)).toContain("h1");
});

test("the wheel scrolls a list of its own under the pointer, then the page once it ends, a swipe keeping to what it began", async () => {
  await open(project.address);

  await page.evaluate(`(() => {
    document.body.style.height = "4000px";
    Object.assign(document.querySelector("ul").style, { height: "60px", overflow: "auto" });
  })()`);

  const scrolled = "[document.querySelector('ul').scrollTop, scrollY]";

  const end = await page.evaluate<number>(
    "(({ scrollHeight, clientHeight }) => scrollHeight - clientHeight)(document.querySelector('ul'))",
  );

  await pick();

  const place = await page.centerOf("document.querySelector('ul')");

  const start = Date.now();

  await roll(place, 20, { at: start });

  expect(await page.evaluate(scrolled)).toEqual([20, 0]);

  await roll(place, 20, { alt: true, at: start + 16 });

  await roll(place, 400, { at: start + 32 });

  await roll(place, 40, { at: start + 48 });

  expect(await page.evaluate(scrolled)).toEqual([end, 0]);

  const selected = await page.evaluate(outlined);

  await roll(place, -100, { alt: true, at: start + 200 });

  expect(await page.evaluate(outlined)).not.toBe(selected);

  await roll(place, -60, { at: start + 216 });

  expect(await page.evaluate(scrolled)).toEqual([end, 0]);

  await roll(place, 40, { at: start + 400 });

  await vi.waitFor(async () => {
    expect(await page.evaluate(scrolled)).toEqual([end, 40]);
  });

  await page.evaluate(`(() => {
    scrollTo(0, 0);
    const list = document.querySelector("ul");
    list.scrollTop = 0;
    list.style.scrollSnapType = "y mandatory";
    for (const { style } of list.children) {
      Object.assign(style, { height: "60px", scrollSnapAlign: "start" });
    }
  })()`);

  for (const index of [0, 1, 2]) {
    await roll(place, 15, { at: start + 1000 + index * 16 });
  }

  expect(await page.evaluate(scrolled)).toEqual([60, 0]);
});

test(
  "a comment on the whole page is reopened, never marked nor missing, and named in the list, report and check",
  { timeout: longLimit },
  async () => {
    await open(project.address);

    const whole = "The whole page";

    await openBar();

    await page.click(buttonNamed("Page"));

    await page.call("Input.insertText", { text: "Approved" });

    await page.press("Escape");

    await vi.waitFor(async () => {
      expect(await readComments()).toMatchObject([
        {
          confident: "Approved",
          element: null,
          source: null,
          page: "/",
        },
      ]);
    });

    await reload();

    await vi.waitFor(async () => {
      expect(await page.evaluate(status)).toBe("1 comment");
    });

    expect(
      await page.evaluate(
        `${layer}.shadowRoot.querySelectorAll('.mark').length`,
      ),
    ).toBe(0);

    await page.press("Space", { key: " ", alt: true });

    await page.press("ArrowRight");

    await page.press("Enter", { text: "\r" });

    expect(await page.evaluate(`${editor}.ariaLabel`)).toBe(
      `Comment on ${whole}`,
    );

    expect(await page.evaluate(`${field("Confident")}.value`)).toBe("Approved");

    await page.press("Escape");

    await toggleList();

    expect(
      await page.evaluate(
        `${layer}.shadowRoot.querySelector('.list').innerText`,
      ),
    ).toMatch(/This page\s+The whole page\s+Approved/u);

    await send();

    const { stdout } = await waitForSend();

    expect(stdout).toContain(`## 1. ${whole}\n`);

    expect(stdout).not.toContain("not found");

    expect((await checkEdit()).stdout).toMatch(
      /On a step opened again.+\n- \S+ The whole page: opened, with no element/u,
    );

    await answer([(await readComments())[0].id]);

    await reload();

    await vi.waitFor(async () => {
      expect(await page.evaluate(status)).toBe("0 comments");
    });

    await openBar();

    await page.click(buttonNamed("Page"));

    expect(await page.evaluate(`${field("Confident")}.value`)).toBe("");
  },
);

test("a first tap selects and a second one picks, the row of a touch screen choosing the depth", async () => {
  await page.call("Emulation.setTouchEmulationEnabled", { enabled: true });

  await open(project.address);

  await page.tap(handle);

  expect(await page.evaluate(`${draft}.checkVisibility()`)).toBe(true);

  expect(await page.evaluate(isDrafting)).toBe(false);

  await page.tap(buttonNamed("Pick"));

  await page.tap("document.querySelector('a')");

  expect(await page.evaluate(outlined)).toBe("a “Read more”");

  await page.tap(buttonNamed("The element around"));

  expect(await page.evaluate(outlined)).toContain("p “Read more");

  await page.tap(buttonNamed("Cancel"));

  expect(await page.evaluate(bar)).toBeNull();

  await page.tap(handle);

  await page.tap(buttonNamed("Pick"));

  await page.tap("document.querySelector('a')");

  await page.tap("document.querySelector('a')");

  await page.tap(buttonNamed("Comment"));

  expect(await page.evaluate(`${editor}.ariaLabel`)).toContain("Read more");

  await page.press("Escape");

  await page.tap(handle);

  await page.tap(buttonNamed("Page"));

  expect(await page.evaluate(`${editor}.ariaLabel`)).toBe(
    "Comment on The whole page",
  );
});

test("a picked element is found again after a redraw, and never mistaken for its likes", async () => {
  const row = `(${outline}) && [...document.querySelectorAll("li")].find((row) => Math.abs(row.querySelector("button").getBoundingClientRect().top - ${outline}.getBoundingClientRect().top) < 1)?.textContent`;

  await open(project.address);

  await pick();

  await page.click("document.querySelectorAll('li button')[1]");

  await redraw(["Plasma", "Citadel", "Arzier"]);

  await vi.waitFor(async () => {
    expect(await page.evaluate(row)).toBe("Arzier Buy");
  });

  await redraw(["Plasma", "Citadel"]);

  await vi.waitFor(async () => {
    expect(await page.evaluate(outlined)).toBeUndefined();
  });
});

test("a comment is kept as a draft until closed, then reopened, changed and removed", async () => {
  await open(project.address);

  await comment("document.querySelector('a')", "Too quiet");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        page: "/",
        confident: "Too quiet",
        draft: true,
        element: {
          tag: "a",
          text: "Read more",
          heading: "Families",
        },
      },
    ]);
  });

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([{ draft: false }]);
  });

  await pick();

  await page.click("document.querySelector('a')");

  await page.click(buttonNamed("Comment"));

  expect(await page.evaluate(`${field("Confident")}.value`)).toBe("Too quiet");

  await page.evaluate(`${field("Unsure")}.focus()`);

  await page.call("Input.insertText", { text: "Or a button?" });

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        confident: "Too quiet",
        unsure: "Or a button?",
        draft: false,
      },
    ]);
  });

  await page.click(`${layer}.shadowRoot.querySelector('.mark')`);

  await page.click(buttonNamed("Delete"));

  await vi.waitFor(async () => {
    expect(await readComments()).toEqual([]);
  });
});

test("an open comment comes back after a reload, and one whose element is gone is counted and listed", async () => {
  await open(project.address);

  await comment("document.querySelectorAll('li button')[1]", "Which one?");

  await reload();

  await vi.waitFor(async () => {
    expect(await page.evaluate(`${field("Confident")}?.value`)).toBe(
      "Which one?",
    );
  });

  await page.press("Escape");

  await redraw(["Citadel"]);

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("1 comment, 1 not showing");
  });

  await toggleList();

  await vi.waitFor(async () => {
    expect(
      await page.evaluate(
        `${layer}.shadowRoot.querySelector('.list').textContent`,
      ),
    ).toMatch(/their element not showing now.*Which one\?/u);
  });
});

test("Send saves first, and refuses while the server does not", async () => {
  const path = join(project.folder, "comments.json");

  await open(project.address);

  await mkdir(project.folder, { recursive: true });

  await writeFile(path, "{ broken");

  await comment("document.querySelector('h1')", "Good");

  await openBar();

  await page.click(buttonNamed("Send 1"));

  await vi.waitFor(async () => {
    expect(await page.evaluate(outcome)).toContain("Not saved, not sent");
  });

  expect(await page.evaluate(`${editor} === null`)).toBe(true);

  await expect(readFile(join(project.folder, "sent.json"))).rejects.toThrow(
    "ENOENT",
  );

  await rm(path);

  await page.click(buttonNamed("Send again 1"));

  await vi.waitFor(async () => {
    expect(
      await readFile(join(project.folder, "sent.json"), "utf-8"),
    ).toContain("at");
  });

  expect(await readComments()).toMatchObject([
    { confident: "Good", draft: false },
  ]);
});

test("a page declaring personas, variants and actions gets them offered, is told each choice and keeps it across a reload", async () => {
  await project.stop();

  project = await startProject({
    page: `<!doctype html>
<title>Tea</title>
<h1>Tea</h1>
<script type="module">
  window.told = [];
  window.protomatic = {
    personas: [{ name: "Vera", story: "Buys tea" }, { name: "Omar", story: "Knows the shop" }],
    applyPersona: ({ name }, cause) => told.push(name + " " + cause),
    variants: [{ name: "A", principle: "One at a time" }, { name: "B", principle: "All at once" }],
    applyVariant: ({ name }) => told.push(name),
    actions: [{ label: "Fill", run: () => told.push("filled") }, { label: "Next", isPrimary: true, run: () => told.push("next") }],
  };
</script>`,
    server: {
      cors: {},
    },
  });

  const told = "window.told.splice(0).join()";

  const card = `${layer}.shadowRoot.querySelector('.story:not([hidden])')`;

  await open(`${project.address}?a=1#top`);

  expect(await page.evaluate(told)).toBe("Vera load,A");

  expect(await page.evaluate(`${card}.innerText`)).toContain("Buys tea");

  await openBar();

  await page.point(buttonNamed("More"));

  await page.point(buttonNamed("Persona: Vera"));

  await page.click(buttonNamed("Omar"));

  await openBar();

  await page.point(buttonNamed("Variant: A"));

  await page.click(buttonNamed("B: All at once"));

  await choose("Fill");

  await openBar();

  await page.click(buttonNamed("Next"));

  expect(await page.evaluate(told)).toBe("Omar choice,B,filled,next");

  await reload();

  expect(await page.evaluate(told)).toBe("Omar load,B");

  expect(await page.evaluate("location.search + location.hash")).toBe(
    "?a=1&protomatic-variant=B#top",
  );

  expect(await page.evaluate(`${card}.innerText`)).toContain("Knows the shop");

  await page.click(buttonNamed("Restart"));

  expect(await page.evaluate(told)).toBe("Omar restart");

  await comment("document.querySelector('h1')", "Larger");

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain("as persona Omar, on variant B");

  await page.click(buttonNamed("Close the story"));

  await reload();

  expect(await page.evaluate(`${card} === null`)).toBe(true);

  await page.evaluate("window.protomatic = { actions: [] }");

  await openBar();

  await page.point(buttonNamed("More"));

  expect(await page.evaluate(`${layer}.shadowRoot.textContent`)).not.toMatch(
    /Persona: |Variant: |Omar/u,
  );
});

test("a comment holds the state it was left in, with what the project adds to it", async () => {
  await open(project.address);

  await page.evaluate(`(() => {
    window.step = 1;
    window.protomatic = {
      session: () => ({ persona: "Vera" }),
      visit: async () => ({ template: "product" }),
      comment: () => {
        if (window.step === 3) throw new Error("No cart");
        return { step: window.step };
      },
    };
  })()`);

  await comment("document.querySelector('h1')", "One");

  await page.press("Escape");

  await page.evaluate(
    "window.step = 2; document.querySelector('dialog').show()",
  );

  await comment("document.querySelector('a')", "Two");

  await page.press("Escape");

  await page.evaluate("window.step = 3");

  await comment("document.querySelector('ul')", "Three");

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(
      JSON.parse(
        await readFile(join(project.folder, "comments.json"), "utf-8"),
      ),
    ).toMatchObject({
      sessions: [
        {
          browser: expect.stringContaining("Chrome"),
          facts: { persona: "Vera" },
        },
      ],
      visits: [
        {
          address: project.address,
          title: "Shop",
          code: null,
          facts: { template: "product" },
        },
      ],
      comments: [
        {
          confident: "One",
          dialog: null,
          facts: { step: 1 },
        },
        {
          confident: "Two",
          dialog: "dialog “Close”",
          facts: { step: 2 },
        },
        {
          confident: "Three",
          facts: null,
        },
      ],
    });
  });
});

test("a picked element opens its menu under the pointer, reactions adding up and one path adding one", async () => {
  await open(project.address);

  await pick();

  await page.click("document.querySelector('h1')");

  expect(
    await page.evaluate(`(() => {
      const [heading, button] = [document.querySelector("h1"), ${buttonNamed("Comment")}].map((element) => element.getBoundingClientRect());
      return Math.hypot(heading.x + heading.width / 2 - button.x - button.width / 2, heading.y + heading.height / 2 - button.y - button.height / 2) < 2;
    })()`),
  ).toBe(true);

  for (const choice of ["Bad", "Spacing", "Too close", "Uneven", "Good"]) {
    await page.click(buttonNamed(choice));
  }

  expect(await page.evaluate(`${buttonNamed("Good")}.ariaChecked`)).toBe(
    "true",
  );

  await page.press("Escape");

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        confident: "",
        draft: false,
        element: {
          tag: "h1",
        },
        reactions: [
          {
            verdict: "bad",
            subject: "Spacing",
            point: "Too close",
            text: "",
          },
          {
            verdict: "bad",
            subject: "Spacing",
            point: "Uneven",
          },
          {
            verdict: "good",
            subject: null,
            point: null,
          },
        ],
      },
    ]);
  });

  await comment("document.querySelector('h1')", "Give it air");

  await page.click(buttonNamed("Remove Good"));

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { confident: "Give it air", reactions: [{}, {}] },
    ]);
  });
});

test("a reaction takes a text of its own, and one field opens alone, by keys too", async () => {
  await open(project.address);

  await pick();

  await page.click("document.querySelector('h1')");

  await page.point(buttonNamed("Bad"));

  await page.point(buttonNamed("Size"));

  await page.click(buttonNamed("Too big, with a text"));

  expect(await page.evaluate(`${field("Confident")}.checkVisibility()`)).toBe(
    false,
  );

  await page.call("Input.insertText", { text: "Twice the rest" });

  await page.press("Escape");

  await page.press("KeyC", { alt: true });

  await page.point("document.querySelector('h1')");

  await page.press("Enter");

  await page.press("ArrowDown");

  await page.press("ArrowDown");

  await page.press("Enter", { text: "\r" });

  await page.call("Input.insertText", { text: "Or all smaller" });

  expect(
    await page.evaluate(`${field("Bad · Size · Too big")}.checkVisibility()`),
  ).toBe(false);

  await page.press("Escape");

  await send();

  expect(await readComments()).toMatchObject([
    {
      unsure: "Or all smaller",
      draft: false,
      reactions: [{ point: "Too big", text: "Twice the rest" }],
    },
  ]);

  expect((await printOpen()).stdout).toContain(
    "bad › Size › Too big: Twice the rest",
  );
});

test("a name of one's own is typed in a menu, offered again to another browser, and counted once a comment", async () => {
  await open(project.address);

  await pick();

  await page.click("document.querySelector('h1')");

  await page.click(buttonNamed("Bad"));

  await page.click(buttonNamed("Spacing"));

  await page.click(
    `[...${layer}.shadowRoot.querySelectorAll('.menu')].at(-1).querySelector('.item:last-child button')`,
  );

  await page.call("Input.insertText", { text: "  Off   the grid " });

  await page.point("document.querySelector('h1')");

  await sleep(600);

  await page.press("Enter");

  expect(
    await page.evaluate(`${buttonNamed("Off the grid")}.ariaChecked`),
  ).toBe("true");

  await page.point(buttonNamed("Comment"));

  await page.click(buttonNamed("Other…"));

  await page.press("Escape");

  await page.click(buttonNamed("Other…"));

  await page.call("Input.insertText", { text: "Question" });

  await page.press("Enter");

  expect(await page.evaluate(`${field("Confident")}.checkVisibility()`)).toBe(
    false,
  );

  await page.call("Input.insertText", { text: "Is it a title?" });

  await page.press("Escape");

  await send();

  const [saved] = await readComments();

  expect(saved).toMatchObject({
    confident: "",
    kinds: [{ name: "Question", text: "Is it a title?" }],
    reactions: [{ subject: "Spacing", point: "Off the grid" }],
  });

  const report = (await printOpen()).stdout;

  expect(report).toContain("Question: Is it a title?");

  expect(report).toContain("bad › Spacing › Off the grid");

  await pick();

  await page.click("document.querySelector('h1')");

  await page.point(buttonNamed("Comment"));

  await page.click(buttonNamed("Confident"));

  await page.call("Input.insertText", { text: "Yes" });

  await page.press("Escape");

  await send();

  const { stdout } = await runIn(project.root)("remarks", project.folder);

  expect(stdout).toContain("- Comment · Question *: 1\n");

  expect(stdout).toContain("- Bad · Spacing · Off the grid *: 1\n");

  expect(stdout).toContain("- Comment · Confident: 1\n");

  expect(stdout).toMatch(/never used: Comment · Unsure, .*Bad · Idea/u);

  expect(stdout).not.toMatch(/never used: .*Bad · Spacing,/u);

  const counts = join(project.folder, "tool/tags.json");

  expect(JSON.parse(await readFile(counts, "utf-8"))).toEqual({
    comments: { [saved.id]: expect.any(Array) },
  });

  await rm(join(project.folder, "comments.json"));

  await page.evaluate("localStorage.clear()");

  await reload();

  await pick();

  await page.click("document.querySelector('h1')");

  await page.point(buttonNamed("Comment"));

  expect(await page.evaluate(`${buttonNamed("Question")}?.role`)).toBe(
    "menuitem",
  );

  expect(await page.evaluate(`${buttonNamed("Unsure")}?.role`)).toBe(
    "menuitem",
  );
});

test("a menu left without a choice leaves no comment", async () => {
  await open(project.address);

  await pick();

  await page.click("document.querySelector('h1')");

  await page.press("Space", { key: " ", alt: true });

  expect(
    await page.evaluate(
      `${layer}.shadowRoot.querySelectorAll('.menu.row').length`,
    ),
  ).toBe(1);

  await page.press("Escape");

  expect(await page.evaluate(status)).toBe("0 comments");

  await comment("document.querySelector('h1')", "Now");

  await expect.poll(() => page.evaluate(status)).toBe("1 comment");
});

test("a Send whose bar was closed tells its outcome, the focus staying in the page", async () => {
  await open(project.address);

  await comment("document.querySelector('h1')", "Larger");

  await page.press("Escape");

  await page.evaluate(`(() => {
    const ask = window.fetch;
    const answered = new Promise((resolve) => { window.answer = resolve; });
    window.fetch = async (...asked) => {
      if (String(asked[0]).endsWith("/send")) await answered;
      return ask(...asked);
    };
    document.body.append(document.createElement("input"));
  })()`);

  await openBar();

  await page.click(buttonNamed("Send 1"));

  await page.press("Escape");

  await page.evaluate(
    "document.querySelector('input').focus(), window.answer()",
  );

  await expect.poll(() => page.evaluate(outcome)).toMatch(/^✓ Sent/u);

  expect(await page.evaluate("document.activeElement.tagName")).toBe("INPUT");
});

test("nothing of the layer runs under the scrollbar of its page, nor a menu over the outcome of a Send", async () => {
  function edgesOf(
    expression: string,
  ): Promise<{ top: number; right: number; bottom: number }> {
    return page.evaluate(`${expression}.getBoundingClientRect().toJSON()`);
  }

  await open(project.address);

  await page.evaluate(`document.head.insertAdjacentHTML(
    "beforeend",
    "<style>html::-webkit-scrollbar { width: 40px } body { height: 300vh }</style>",
  )`);

  const edge = await page.evaluate<number>(
    "document.documentElement.clientWidth",
  );

  expect(edge).toBe(await page.evaluate("innerWidth - 40"));

  await comment("document.querySelector('h1')", "Larger");

  await page.press("Escape");

  await page.drag(handle, { x: 500, y: 500 });

  await send();

  await page.point(buttonNamed("More"));

  await expect.poll(() => page.evaluate(`Boolean(${nested})`)).toBe(true);

  const told = `${layer}.shadowRoot.querySelector('.outcome')`;

  const parts = await awaitAll(
    map([handle, bar, nested, told], (part) => {
      return edgesOf(part);
    }),
  );

  expect(max(...map(parts, ({ right }) => right))).toBeLessThanOrEqual(
    edge - 8,
  );

  const [menu, outcomeBox] = parts.slice(2);

  expect(outcomeBox?.bottom).toBeLessThanOrEqual(menu?.top ?? 0);
});

test("a comment saved before reactions existed takes one", async () => {
  await open(project.address);

  await comment("document.querySelector('h1')", "Old");

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([{ draft: false }]);
  });

  const path = join(project.folder, "comments.json");

  const { comments, ...file } = JSON.parse(await readFile(path, "utf-8"));

  await writeFile(
    path,
    JSON.stringify({
      ...file,
      comments: comments.map(
        ({ reactions, ...old }: { reactions: unknown }) => {
          return old;
        },
      ),
    }),
  );

  await reload();

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("1 comment");
  });

  await pick();

  await page.click("document.querySelector('h1')");

  await page.click(buttonNamed("Good"));

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { confident: "Old", reactions: [{ verdict: "good" }] },
    ]);
  });
});

test("a comment whose element is only hidden is counted until it shows again", async () => {
  await open(project.address);

  await comment("document.querySelector('a')", "Say why");

  await page.press("Escape");

  await page.evaluate("document.querySelector('a').hidden = true");

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("1 comment, 1 not showing");
  });

  await page.evaluate("document.querySelector('a').hidden = false");

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("1 comment");
  });
});

test("the panels of the layer and those the page marks are moved, and kept in view", async () => {
  const persona = "document.querySelector('aside')";

  function placeOf(expression: string): Promise<{ x: number; y: number }> {
    return page.evaluate(
      `(({ x, y }) => ({ x, y }))(${expression}.getBoundingClientRect())`,
    );
  }

  await open(project.address);

  const drawPersona = `document.body.insertAdjacentHTML("beforeend", "<aside data-protomatic-movable='persona' style='position: fixed; top: 20px; right: 20px; width: 100px; height: 80px'>Vera</aside>")`;

  await page.evaluate(drawPersona);

  await vi.waitFor(async () => {
    expect(await page.evaluate(`${persona}.style.cursor`)).toBe("grab");
  });

  const before = await placeOf(persona);

  await page.drag(persona, { x: -120, y: 60 });

  expect(await placeOf(persona)).toEqual({
    x: before.x - 120,
    y: before.y + 60,
  });

  await page.drag(handle, { x: -5000, y: -5000 });

  expect(await placeOf(handle)).toEqual({ x: 8, y: 8 });

  expect(await page.evaluate(bar)).toBeNull();

  await comment("document.querySelector('h1')", "Moved");

  const beside = await placeOf(editor);

  await page.drag(`${editor}.querySelector('h2')`, { x: 50, y: 10 });

  expect(await placeOf(editor)).toEqual({
    x: beside.x + 50,
    y: beside.y + 10,
  });

  await page.press("Escape");

  await reload();

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("1 comment");
  });

  await page.evaluate(drawPersona);

  await vi.waitFor(async () => {
    expect(await placeOf(persona)).toEqual({
      x: before.x - 120,
      y: before.y + 60,
    });
  });

  expect(await placeOf(handle)).toEqual({ x: 8, y: 8 });
});

test("a report leads from an element with no name of its own to the script drawing it", async () => {
  await writeFile(
    join(project.root, "draw.js"),
    `const holder = document.createElement("div");
holder.dataset.part = "count";
holder.append(document.createElement("i"));
holder.firstChild.textContent = String(6 * 7);
document.body.append(holder);
`,
  );

  await writeFile(
    join(project.root, "unloaded.js"),
    `export const holder = '<div data-part="count"><i>42</i></div>';\n`,
  );

  await open(project.address);

  await page.evaluate(
    `new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "/draw.js";
      script.onload = () => resolve(true);
      document.head.append(script);
    })`,
  );

  const waiting = waitForSend();

  await comment("document.querySelector('[data-part] > i')", "Too small");

  await send();

  const { stdout } = await waiting;

  expect(stdout).toMatch(/Written: \S+\/draw\.js:2 \(data-part, around it/u);

  expect(stdout).toMatch(/Scripts naming it, [^\n]*?: \S+\/draw\.js:2 /u);

  expect(stdout).not.toContain("unloaded.js");

  expect(
    await readFile(join(project.folder, "comments.json"), "utf-8"),
  ).not.toContain("/draw.js");

  const [{ id }] = await readComments();

  const styled = await run(process.execPath, [
    resolve("dist/bin/protomatic.mjs"),
    "styles",
    project.folder,
    id,
  ]);

  expect(styled.stdout).toMatch(/Written: \S+\/draw\.js:2 /u);

  expect(styled.stdout).toMatch(
    /Scripts naming it, [^\n]*?: \S+\/draw\.js:2 /u,
  );
});

test("a Send ends the wait with the comments not reported yet, each with the places to edit", async () => {
  await open(project.address);

  const waiting = waitForSend();

  await comment("document.querySelectorAll('li')[1]", "Too tight");

  await send();

  const { stdout } = await waiting;

  expect(stdout).toContain("1 written or changed, 0 others unchanged");

  expect(stdout).toContain("confident: Too tight");

  expect(stdout).toMatch(/Written: \S+\/index\.html:16 \(text “Arzier”\)/u);

  expect(stdout).toMatch(
    /Element: li, .+\n {2}\S+\/shop\.css:7 & > li \{ padding: var\(--gap\) \}\n {2}:11 @media \(width > 1px\) ul > li \{ color: teal \}\n {2}--gap: 12px\n/u,
  );

  expect(stdout).toMatch(
    /Parent: ul, .+\n {2}\S+\/shop\.css:3 ul \{ --gap: 12px; :4 padding: 0 \}/u,
  );

  expect(stdout).not.toMatch(/box-sizing|color: red|Not found/u);
});

test("a report tells what else each rule of an element draws, the files using it, and the others of its job looking otherwise", async () => {
  await project.stop();

  project = await startProject({
    page: `<!doctype html>
<title>Buttons</title>
<link rel="stylesheet" href="/buttons.css">
<button class="buy">Buy</button> <button class="buy">Try</button>
<button class="buy small">Hint</button> <button class="buy" hidden>Gone</button>
<input id="name"> <input type="text" class="small"> <input type="checkbox" class="small">
<x-card></x-card> <x-card></x-card>
<script>
  customElements.define("x-card", class extends HTMLElement {
    connectedCallback() {
      this.attachShadow({ mode: "open" }).innerHTML = "<style>.price { color: teal }</style><b class=price>60</b>";
    }
  });
</script>`,
    files: {
      "buttons.css": ".buy { font-size: 16px; padding: 8px }\n.small { padding: 4px }",
      "cart.js": "draw({ class: 'buy' });",
    },
    server: {
      cors: {},
    },
  });

  await open(project.address);

  await comment("document.querySelector('.buy')", "Larger");

  await page.press("Escape");

  await comment("document.querySelector('#name')", "Larger");

  await page.press("Escape");

  await comment(
    "document.querySelector('x-card').shadowRoot.querySelector('.price')",
    "Darker",
  );

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toMatch(
    /Reach of its rules:\n {2}\.buy draws 4 here, used in (?=[^\n]*index\.html)(?=[^\n]*cart\.js)/u,
  );

  expect(stdout).toMatch(
    /Other button of the page: 1× as button\.buy\.small, padding 4px \(here 8px\)/u,
  );

  expect(stdout).toMatch(
    /Other input\[type=text\] of the page: 1× as input\.small, padding 4px/u,
  );

  expect(stdout).toContain(".price draws 2 here");
});

test("a Send stays to be reported until a wait has printed it", async () => {
  await open(project.address);

  const stopped = new AbortController();

  const waiting = waitForSend(stopped.signal);

  stopped.abort();

  await expect(waiting).rejects.toThrow("aborted");

  await comment("document.querySelector('h1')", "Larger");

  await send();

  expect((await waitForSend()).stdout).toContain("confident: Larger");

  await comment("document.querySelector('price-tag')", "Bolder");

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain("1 written or changed, 1 other unchanged");

  expect(stdout).toContain("confident: Bolder");

  expect(stdout).not.toContain("Larger");
});

test("open comments are printed again at will, those no report told apart, leaving the next wait as it was", async () => {
  expect((await printOpen()).stdout).toContain("No comment is saved");

  await open(project.address);

  await comment("document.querySelectorAll('li')[1]", "Too tight");

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([{ confident: "Too tight" }]);
  });

  const unsent = (await printOpen()).stdout;

  expect(unsent).toContain(
    "Not done: 0 already reported by `wait` or kept for later, 1 not",
  );

  expect(unsent).toContain("Places not found: no Send told");

  expect(unsent).not.toContain("protomatic answer");

  await send();

  await waitForSend();

  await comment("document.querySelector('h1')", "Larger");

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { confident: "Too tight" },
      { confident: "Larger" },
    ]);
  });

  await writeFile(join(project.root, "index.html"), `\n\n${shop}`);

  const [{ id }] = await readComments();

  const { stdout } = await printOpen();

  expect((await printOpen()).stdout).toBe(stdout);

  const [told, untold] = split(stdout, "Not reported yet");

  expect(told).toMatch(/Written: \S+\/index\.html:18 \(text “Arzier”\)/u);

  expect(told).toContain(`Id: ${id}\n`);

  expect(told).toContain(
    `pnpm protomatic answer ${project.folder} <id>… --state done\n`,
  );

  expect(told).not.toContain("Larger");

  expect(untold).toContain("confident: Larger");

  await send();

  const next = (await waitForSend()).stdout;

  expect(next).toContain("1 written or changed, 1 other unchanged");

  expect(next).toContain("confident: Larger");

  await answer(
    (await readComments()).map((saved: { id: string }) => {
      return saved.id;
    }),
  );

  expect((await printOpen()).stdout).toContain("all 2 saved are done");
});

test("a comment saved without its source is reported, saying what is missing", async () => {
  await mkdir(project.folder, { recursive: true });

  await writeFile(
    join(project.folder, "comments.json"),
    JSON.stringify({
      sessions: [
        {
          id: "session",
        },
      ],
      visits: [
        {
          id: "visit",
          session: "session",
          address: project.address,
        },
      ],
      comments: [
        {
          id: "a",
          visit: "visit",
          unsure: "Too red?",
        },
      ],
    }),
  );

  await writeFile(
    join(project.folder, "sent.json"),
    JSON.stringify({ at: "now" }),
  );

  const { stdout } = await waitForSend();

  expect(stdout).toContain("unsure: Too red?");

  expect(stdout).toContain("Rules not found");

  expect(stdout).toContain("Places not found");
});

test("a report names the neighbours of a value on a scale, and shows a line holding part of a text", async () => {
  await project.stop();

  project = await startProject({
    page: shop.replace("Families", "<b>Families</b> in print"),
    files: {
      "shop.css": "h1 { font-size: var(--text-large); }",
    },
    scales: [
      {
        written: ["var(--text-*)"],
        steps: {
          huge: "64px",
          large: "32px",
          small: "12px",
        },
      },
    ],
    server: {
      cors: {},
    },
  });

  await open(project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain(
    "On a scale: var(--text-large) 32px (next: var(--text-small) 12px, var(--text-huge) 64px)",
  );

  expect(stdout).toContain("written there: <h1><b>Families</b> in print</h1>");
});

test(
  "a check tells what an edit changed, what it left broken, or that nothing changed",
  { timeout: 30_000 },
  async () => {
    const marked = `${styles}li > ::before, li:hover > ::before { content: "·"; }`;

    await project.stop();

    project = await startProject({
      page: shop,
      files: {
        "shop.css": marked,
      },
      server: {
        cors: {},
        watch: {},
      },
    });

    await open(project.address);

    await comment("document.querySelectorAll('li')[1]", "More air");

    await send();

    await waitForSend();

    const sheet = join(project.root, "shop.css");

    expect((await checkEdit()).stdout).toMatch(
      /li “Arzier Buy”: nothing changed/u,
    );

    await writeFile(sheet, marked.replace("--gap: 12px", "--gap: 20px"));

    const { stdout } = await checkEdit();

    expect(stdout).toMatch(/Edited since the Send of \S+: \S+shop\.css:3\n/u);

    expect(stdout).toMatch(/li “Arzier Buy”: size .+padding-top 12px → 20px/u);

    expect(stdout).toMatch(/Also moved 0,\d+: li/u);

    await comment("document.querySelector('h1')", "Shorter");

    await page.press("Escape");

    await send();

    await waitForSend();

    const later = (await checkEdit()).stdout;

    expect(later).toMatch(/li “Arzier Buy”: size .+padding-top 12px → 20px/u);

    expect(later).toMatch(/h1 “Families”, since \S+: nothing changed/u);

    expect(later).toMatch(/Edited since the Send of \S+: \S+shop\.css:3\n/u);

    await writeFile(sheet, `@import "./nowhere.css";\n${marked}`);

    await expect(checkEdit()).rejects.toMatchObject({
      code: 1,
      stdout: expect.stringMatching(/^Error in \S+shop\.css:1: .*nowhere/u),
    });

    await writeFile(sheet, marked);

    await writeFile(
      join(project.root, "index.html"),
      shop.replace("window.reached = [];", "window.reached = [];\n missing();"),
    );

    await expect(checkEdit()).rejects.toMatchObject({
      code: 1,
      stdout: expect.stringContaining("missing is not defined"),
    });

    await writeFile(join(project.root, "index.html"), shop);

    expect((await checkEdit()).stdout).toContain("nothing changed");

    await page.call("Page.navigate", { url: "about:blank" });

    expect((await checkEdit()).stdout).toMatch(
      /On a step opened again.+\n.+li “Arzier Buy”: nothing changed\n/u,
    );
  },
);

test(
  "a check tells what changed inside an element of the same size, and ignores a file deleted with its import",
  { timeout: 30_000 },
  async () => {
    const card = `.card { width: 300px; height: 600px; } .dot { width: 10px; height: 10px; }
.card:hover:not(:active) { color: red; }`;

    const words = repeat("word ", 60);

    const page = `<!doctype html><link rel="stylesheet" href="/card.css">
<section class="card"><p>${words}end</p><div class="dot"></div></section>
<script type="module" src="/main.js"></script>`;

    await project.stop();

    project = await startProject({
      page,
      files: {
        "card.css": card,
        "main.js": 'import "./extra.js";',
        "extra.js": "globalThis.extra = 1;",
      },
      server: {
        cors: {},
        watch: {},
      },
    });

    const main = join(project.root, "main.js");

    await open(project.address);

    await comment("document.querySelector('.card')", "Bigger dot");

    await send();

    await waitForSend();

    expect((await checkEdit()).stdout).toContain("nothing changed");

    await writeFile(
      join(project.root, "card.css"),
      card.replace("width: 10px", "width: 24px"),
    );

    expect((await checkEdit()).stdout).toMatch(
      /in div\.dot: size 10×10 → 24×10\n/u,
    );

    await writeFile(
      join(project.root, "index.html"),
      page.replace("end</p>", "END</p>"),
    );

    expect((await checkEdit()).stdout).toMatch(/text “….*end” → “….*END”/u);

    await writeFile(main, "globalThis.extra = 2;");

    await rm(join(project.root, "extra.js"));

    expect((await checkEdit()).stdout).not.toContain("Error in");
  },
);

test(
  "a check measures every commented step, whichever the author's page shows",
  { timeout: 60_000 },
  async () => {
    const steps = `<!doctype html>
<title>Steps</title>
<link rel="stylesheet" href="/steps.css">
<main></main>
<script>
  const step = sessionStorage.getItem("step") ?? "who";
  document.querySelector("main").innerHTML = step === "who" ? "<h1>Who</h1>" : "<h2>How many</h2>";
</script>`;

    const sheet = "h1 { padding: 2px; }\nh2 { padding: 3px; }\n";

    await project.stop();

    project = await startProject({
      page: steps,
      files: {
        "steps.css": sheet,
      },
      server: {
        cors: {},
        watch: {},
      },
    });

    const edited = join(project.root, "steps.css");

    await open(project.address);

    await comment("document.querySelector('h1')", "More air");

    await page.press("Escape");

    await page.evaluate("sessionStorage.setItem('step', 'count')");

    await reload();

    await comment("document.querySelector('h2')", "More air too");

    await send();

    await waitForSend();

    const saved = await readComments();

    await writeFile(
      edited,
      sheet.replace("2px", "20px").replace("3px", "30px"),
    );

    const shown = (await checkEdit()).stdout;

    expect(shown).toMatch(
      /In the page its author has open:\n- \S+ h2 “How many”: size .+padding-top 3px → 30px/u,
    );

    expect(shown).toMatch(
      /On a step opened again.+\n- \S+ h1 “Who”: since the comment, size .+; now padding 20px/u,
    );

    await writeFile(
      join(project.root, "index.html"),
      steps.replace("</script>", 'if (step === "who") missing();\n</script>'),
    );

    await expect(checkEdit()).rejects.toMatchObject({
      code: 1,
      stdout: expect.stringMatching(
        new RegExp(
          raw`^Error in [^,]+, met on the step of ${saved[0].id}: .*missing is not defined\n(?!Error)`,
          "u",
        ),
      ),
    });

    await writeFile(join(project.root, "index.html"), steps);

    await page.call("Page.navigate", { url: "about:blank" });

    await writeFile(join(project.root, "index.html"), `${steps}\n`);

    const closed = (await checkEdit()).stdout;

    expect(closed).not.toContain("a page its author has open");

    expect(closed).toMatch(/h1 “Who”: since the comment, .+padding 20px/u);

    expect(closed).toMatch(/h2 “How many”: .+padding-top 3px → 30px/u);

    expect(await readComments()).toEqual(saved);
  },
);

test.for(["before", "after"] as const)(
  "a check waits for a reload a plugin set up %s holds back, or says it never came",
  { timeout: 60_000 },
  async (place) => {
    let isPassing = true;

    const holdReloads: Plugin = {
      name: "hold-reloads",
      configureServer({ environments: { client } }) {
        const send: (
          ...sent: readonly unknown[]
        ) => void = client.hot.send.bind(client.hot);

        client.hot.send = (...sent: readonly unknown[]) => {
          const [payload] = sent;

          if (isPlainObject(payload) && payload.type === "full-reload") {
            setTimeout(() => {
              if (isPassing) {
                send(...sent);
              }
            }, 1500);
          } else {
            send(...sent);
          }
        };
      },
    };

    const script = "document.querySelectorAll('li span')[1].id = 'named';\n";

    await project.stop();

    project = await startProject({
      page: `${shop}<script src="/draw.js"></script>`,
      files: {
        "shop.css": styles,
        "draw.js": script,
      },
      server: {
        cors: {},
        watch: {},
      },
      [place]: holdReloads,
    });

    const file = join(project.root, "draw.js");

    await open(project.address);

    await comment("document.querySelectorAll('li')[1]", "Shorter");

    await send();

    await waitForSend();

    await writeFile(
      file,
      `${script}document.querySelector('#named').textContent = 'Arz';\nmissing();\n`,
    );

    await expect(checkEdit()).rejects.toMatchObject({
      code: 1,
      stdout: expect.stringMatching(
        /^Error in \S+draw\.js:3: .*missing is not defined\n(?:.*\n)*In the page its author has open:\n.*text “Arzier Buy” → “Arz Buy”/u,
      ),
    });

    isPassing = false;

    await writeFile(file, script);

    const { stdout } = await checkEdit();

    expect(stdout).toContain("Left out: a page its author has open");

    expect(stdout).not.toContain("In the page its author has open");

    expect(stdout).toContain("On a step opened again");
  },
);

test(
  "a check tells an edit to a focus style from the focus coming or going",
  { timeout: 30_000 },
  async () => {
    const field = "document.querySelector('[tabindex]')";

    const sheet = `div { --ring: 0; padding: 2px; box-shadow: 0 0 0 var(--ring) teal; }
div:focus { --ring: 3px; }`;

    await project.stop();

    project = await startProject({
      page: shop.replace("<ul>", '<div tabindex="0"><b>Seats</b></div><ul>'),
      files: {
        "shop.css": sheet,
      },
      server: {
        cors: {},
        watch: {},
      },
    });

    await open(project.address);

    await comment(field, "Clearer");

    await send();

    await page.evaluate(`${field}.focus()`);

    await waitForSend();

    expect((await checkEdit()).stdout).toMatch(/“Seats”: nothing changed\n/u);

    await page.evaluate(`${field}.blur()`);

    const { stdout } = await checkEdit();

    expect(stdout).toMatch(
      /“Seats”: nothing changed \(not counted, .+box-shadow.+\)\n/u,
    );

    expect(stdout).not.toContain("→");

    await writeFile(
      join(project.root, "shop.css"),
      sheet.replace("padding: 2px", "padding: 9px").replace("3px", "5px"),
    );

    expect((await checkEdit()).stdout).toMatch(
      /“Seats”: size .+padding-top 2px → 9px.+under div:focus: --ring: 3px; → --ring: 5px; \(not counted/u,
    );

    await page.evaluate(`${field}.focus()`);

    const focused = await checkEdit();

    expect(focused.stdout).toMatch(
      /“Seats”: size .+box-shadow .+3px.+ → .+5px/u,
    );

    expect(focused.stdout).not.toContain("not counted");
  },
);

test("a page's panel is dragged by the grip it holds now, after each redraw", async () => {
  const persona = "document.querySelector('aside')";

  const grip = `${persona}.querySelector('b')`;

  await open(project.address);

  await page.evaluate(
    `document.body.insertAdjacentHTML("beforeend", "<aside data-protomatic-movable='persona' style='position: fixed; top: 20px; left: 300px'></aside>")`,
  );

  await vi.waitFor(async () => {
    expect(await page.evaluate(`${persona}.style.cursor`)).toBe("grab");
  });

  for (const [name, left] of [
    ["Vera", 330],
    ["Marc", 360],
  ] as const) {
    await page.evaluate(
      `${persona}.innerHTML = "<b data-protomatic-grip>${name}</b><p>Buys for a museum</p>"`,
    );

    await vi.waitFor(async () => {
      expect(await page.evaluate(`${grip}.style.cursor`)).toBe("grab");
    });

    await page.drag(`${persona}.querySelector('p')`, { x: 0, y: 90 });

    await page.drag(grip, { x: 30, y: 0 });

    expect(
      await page.evaluate(
        `(({ x, y }) => ({ x, y }))(${persona}.getBoundingClientRect())`,
      ),
    ).toEqual({ x: left, y: 20 });
  }

  expect(await page.evaluate(`${persona}.style.cursor`)).toBe("");
});

test("a comment done frees its element, and comes back as new only once amended", async () => {
  const title = "document.querySelector('h1')";

  await open(project.address);

  await comment(title, "Larger");

  await send();

  const first = await waitForSend();

  const [{ id }] = await readComments();

  expect(first.stdout).toContain(`Id: ${id}\n`);

  expect(first.stdout).toContain(
    `pnpm protomatic answer ${project.folder} <id>… --state done\n`,
  );

  await expect(answer([id, "nowhere"])).rejects.toMatchObject({
    stderr: expect.stringContaining("nowhere"),
  });

  await answer([id]);

  await reload();

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("0 comments");
  });

  expect(
    await page.evaluate(`${layer}.shadowRoot.querySelector('.mark')`),
  ).toBeNull();

  await comment(title, "Now bolder");

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain("1 written or changed, 1 other unchanged");

  expect(stdout).toContain("confident: Now bolder");

  expect(await readComments()).toMatchObject([
    { confident: "Larger" },
    { confident: "Now bolder" },
  ]);

  await rm(join(project.folder, "reported.json"));

  expect((await waitForSend()).stdout).not.toContain("Larger");

  const listed = `[...${layer}.shadowRoot.querySelectorAll('.list h2')].find((title) => title.textContent.startsWith('Done')).nextElementSibling`;

  await toggleList();

  await page.click(listed);

  expect(await page.evaluate(`${field("Confident")}.value`)).toBe("Larger");

  await page.press("Escape");

  expect(await page.evaluate(status)).toBe("1 comment");

  await toggleList();

  await page.click(listed);

  await page.call("Input.insertText", { text: "Still " });

  expect(await page.evaluate(status)).toBe("2 comments");

  await send();

  const amended = (await waitForSend()).stdout;

  expect(amended).toContain("Still");

  expect(amended).not.toContain("Now bolder");
});

test("praise sent alone is answered in its page", async () => {
  await open(project.address);

  await pick();

  await page.click("document.querySelector('h1')");

  await page.click(buttonNamed("Good"));

  await page.press("Escape");

  await page.press("Escape");

  await send();

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("0 comments");
  });

  expect(
    await page.evaluate(`${layer}.shadowRoot.querySelector('.mark')`),
  ).toBeNull();
});

test("an answer shows in the page left alone, one given while its stream was cut too", async () => {
  const title = "document.querySelector('h1')";

  const mark = `${layer}.shadowRoot.querySelector('.mark')`;

  const answered = `${layer}.shadowRoot.querySelector('.list button small')?.textContent`;

  const second = { timeout: 1000 };

  let stream: ServerResponse | null = null;

  let isCut = false;

  await project.stop();

  project = await startProject({
    page: shop,
    before: {
      name: "cut",
      configureServer({ middlewares }) {
        middlewares.use((request, response, next) => {
          if (!endsWith(request.url ?? "", "/stream")) {
            return void next();
          }

          if (isCut) {
            response.statusCode = 503;

            return void response.end();
          }

          stream = response;
          next();
        });
      },
    },
  });

  await open(project.address);

  await comment(title, "Larger");

  await send();

  await waitForSend();

  const [{ id }] = await readComments();

  await toggleList();

  await answer([id], "taken", "On it");

  await expect
    .poll(() => page.evaluate(`${mark}.ariaLabel`), second)
    .toMatch(/Taken, .+: On it$/u);

  expect(await page.evaluate(answered)).toMatch(/^Taken, .+: On it$/u);

  expect((await printOpen()).stdout).toMatch(/State: taken since \S+: On it/u);

  isCut = true;

  await vi.waitFor(() => {
    expect(stream).not.toBeNull();
  });

  (stream as ServerResponse | null)?.destroy();

  await answer([id], "awaiting", "Which size?");

  await sleep(1500);

  expect(await page.evaluate(answered)).toContain("Taken");

  isCut = false;

  await expect
    .poll(() => page.evaluate(answered), { timeout: 5000 })
    .toMatch(/^Awaiting you, .+: Which size\?$/u);

  expect(await page.evaluate(status)).toBe("1 comment");

  await comment(title, "Bolder too");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { confident: "Larger" },
      { confident: "Bolder too" },
    ]);
  });
});

test("the panel of a comment tells its answer above the fields, while its author writes and after a reload", async () => {
  const told = `${editor}?.querySelector('.answer:not([hidden])')?.textContent`;

  const written = `${field("Confident")}.value`;

  const second = { timeout: 1000 };

  await open(project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  await waitForSend();

  const [{ id }] = await readComments();

  await page.click(`${layer}.shadowRoot.querySelector('.mark')`);

  expect(await page.evaluate(`Boolean(${editor})`)).toBe(true);

  expect(await page.evaluate(told)).toBeUndefined();

  await page.call("Input.insertText", { text: "Much " });

  const amended = await page.evaluate(written);

  await answer([id], "awaiting", "Which size?");

  await expect
    .poll(() => page.evaluate(told), second)
    .toMatch(/^Awaiting you, .+: Which size\?$/u);

  expect(await page.evaluate(written)).toBe(amended);

  expect(
    await page.evaluate(
      `${editor}.querySelector('.answer').getBoundingClientRect().bottom <= ${field("Confident")}.getBoundingClientRect().top`,
    ),
  ).toBe(true);

  await page.call("Input.insertText", { text: "Twice " });

  await reload();

  await vi.waitFor(async () => {
    expect(await page.evaluate(told)).toContain("Which size?");
  });

  expect(await page.evaluate(written)).toContain("Twice");
});

test("a comment amended while the agent acts on it stays open", async () => {
  await open(project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  await waitForSend();

  const [{ id }] = await readComments();

  await comment("document.querySelector('h1')", "Much ");

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect((await readComments())[0].confident).toContain("Much");
  });

  await answer([id]);

  await reload();

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("1 comment");
  });

  await send();

  expect((await waitForSend()).stdout).toContain("Much");
});

test("the bar opens where the author is looking, by keys alone too, and gives the focus back", async () => {
  await open(project.address);

  await page.evaluate(
    "document.body.style.height = '4000px'; document.body.prepend(document.createElement('input')); document.querySelector('input').focus()",
  );

  const focused = `(${layer}.shadowRoot.activeElement ?? document.activeElement).firstChild?.data ?? document.activeElement.localName`;

  const rest = await page.centerOf(handle);

  const middle = await page.evaluate<typeof rest>(
    "(({ clientWidth, clientHeight }) => ({ x: clientWidth / 2, y: clientHeight / 2 }))(document.documentElement)",
  );

  function call() {
    return page.press("Space", { key: " ", alt: true });
  }

  function expectAt(expression: string, place: typeof rest) {
    return expect
      .poll(async () => {
        const { x, y } = await page.centerOf(expression);

        return hypot(x - place.x, y - place.y) < 2;
      })
      .toBe(true);
  }

  await call();

  await expectAt(buttonNamed("Pick"), middle);

  expect(await page.evaluate(isDrafting)).toBe(true);

  await page.press("ArrowRight");

  expect(await page.evaluate(focused)).toBe("Page");

  await page.press("ArrowRight");

  await page.press("ArrowDown");

  expect(await page.evaluate(focused)).toBe("0 comments");

  await page.press("Escape");

  expect(await page.evaluate(focused)).toBe("⋯");

  await page.press("Escape");

  expect(await page.evaluate(bar)).toBeNull();

  expect(await page.evaluate(focused)).toBe("input");

  await page.point("document.querySelector('h1')");

  await page.point("document.querySelector('li')");

  const pointer = await page.centerOf("document.querySelector('li')");

  await call();

  await expectAt(buttonNamed("Pick"), pointer);

  expect(await page.centerOf(handle)).toEqual(rest);

  await call();

  await page.evaluate(
    "new Promise((done) => { document.addEventListener('scroll', done, { once: true }); scrollTo(0, 300); })",
  );

  await page.call("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    ...pointer,
  });

  await call();

  await expectAt(buttonNamed("Pick"), middle);

  await page.press("Enter", { text: "\r" });

  expect(await page.evaluate(isPicking)).toBe(true);

  await page.click(handle);

  expect(await page.evaluate(isPicking)).toBe(false);
});

test("the bar tells how its Send went, then closes at a press outside, which reaches what it is on, a frame included", async () => {
  await open(project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  await page.evaluate(`(() => {
    const [below, frame] = ["button", "iframe"].map((tag) => document.createElement(tag));
    below.addEventListener("click", () => { window.pressed = true; });
    document.body.append(below, frame);
  })()`);

  await page.click("document.body.querySelector(':scope > button')");

  expect(await page.evaluate("window.pressed")).toBe(true);

  expect(await page.evaluate(`[${bar}, ${outcome}]`)).toEqual([
    null,
    undefined,
  ]);

  await openBar();

  await page.click("document.querySelector('iframe')");

  await expect.poll(() => page.evaluate(bar)).toBeNull();
});

test("a menu opens on hover, outlives a redraw of the page, and stays once clicked", async () => {
  await open(project.address);

  await openBar();

  await page.point(buttonNamed("More"));

  await page.evaluate(`window.held = ${buttonNamed("On Protomatic")}`);

  await redraw(["Citadel"]);

  await page.evaluate(
    "document.body.insertAdjacentHTML('beforeend', '<button data-protomatic-control>Restart</button>')",
  );

  await expect
    .poll(() => page.evaluate(`${buttonNamed("Restart")} !== undefined`))
    .toBe(true);

  expect(
    await page.evaluate(`window.held === ${buttonNamed("On Protomatic")}`),
  ).toBe(true);

  await page.point("document.querySelector('h1')");

  await expect.poll(() => page.evaluate(nested)).toBeNull();

  expect(await page.evaluate(`${bar} !== null`)).toBe(true);

  await page.click(buttonNamed("More"));

  await page.point(buttonNamed("Pick"));

  expect(await page.evaluate(nested)).toBeNull();
});

test("turning off hides the layer and gives the page its controls back, until Alt and Space", async () => {
  await open(project.address);

  await page.evaluate(
    "document.body.insertAdjacentHTML('beforeend', '<button data-protomatic-control>Restart</button>')",
  );

  const isOffered = "document.querySelector('[data-protomatic-control]').checkVisibility()";

  await expect.poll(() => page.evaluate(isOffered)).toBe(false);

  await comment("document.querySelector('h1')", "Larger");

  await choose("Turn off");

  await page.press("KeyC", { alt: true });

  expect(
    await page.evaluate(
      `[${layer}.checkVisibility(), ${isPicking}, ${isOffered}]`,
    ),
  ).toEqual([false, false, true]);

  await page.press("Space", { key: " ", alt: true });

  expect(
    await page.evaluate(
      `[${layer}.checkVisibility(), ${bar} !== null, ${isOffered}]`,
    ),
  ).toEqual([true, true, false]);
});

const panel = `${editor}?.querySelector('h2').textContent`;

function protomatic(...parameters: readonly string[]) {
  return run(process.execPath, [
    resolve("dist/bin/protomatic.mjs"),
    ...parameters,
  ]);
}

async function readRemarks() {
  const file = await readFile(
    join(project.folder, "tool/comments.json"),
    "utf-8",
  );

  return JSON.parse(file).comments;
}

test(
  "a remark on Protomatic is left while picking, apart from the comments, until it is forwarded",
  { timeout: longLimit },
  async () => {
    await open(project.address);

    await comment("document.querySelector('h1')", "Larger");

    await pick();

    await page.point("document.querySelector('li span')");

    await page.press("Space", { key: " ", alt: true });

    for (const key of [
      "ArrowRight",
      "ArrowRight",
      "ArrowRight",
      "ArrowDown",
      "ArrowDown",
    ]) {
      await page.press(key);
    }

    await page.press("Enter", { text: "\r" });

    await page.call("Input.insertText", { text: "The wheel jumps" });

    await expect.poll(readRemarks).toMatchObject([
      {
        text: "The wheel jumps",
        layer: {
          isPicking: true,
          selected: "span “Citadel”",
          commented: null,
          isServerUnreachable: false,
        },
      },
    ]);

    expect(await readComments()).toHaveLength(1);

    expect(await page.evaluate(status)).toBe("1 comment");

    await reload();

    await expect.poll(() => page.evaluate(panel)).toContain("On Protomatic");

    await comment("document.querySelector('h1')", " Bold");

    expect(await page.evaluate(panel)).toContain("h1");

    await choose("On Protomatic");

    expect(await page.evaluate(panel)).toContain("On Protomatic");

    await page.call("Input.insertText", { text: "The bar hides" });

    await expect.poll(readRemarks).toHaveLength(2);

    const [first, second] = await readRemarks();

    expect(second.layer).toMatchObject({
      isPicking: false,
      commented: "h1 “Families”",
    });

    await send();

    const sent = (await waitForSend()).stdout;

    expect(sent).toMatch(/1 written or changed, 0 others/u);

    expect(sent).toMatch(
      /\n.*2 remarks on Protomatic.*protomatic remarks.*\n$/u,
    );

    expect(sent).not.toContain("wheel");

    const printed = (await protomatic("remarks", project.folder)).stdout;

    expect(printed).toMatch(
      /The wheel jumps\n\nPage: http.+, window \d+×\d+, .+\nBuild: \d.+\nLayer just before: picking, `span “Citadel”` selected/u,
    );

    await page.click(buttonNamed("The wheel jumps"));

    await page.call("Input.insertText", { text: " twice" });

    await expect
      .poll(async () => (await readRemarks())[0].text)
      .toContain("twice");

    await protomatic(
      "answer",
      join(project.folder, "tool"),
      first.id,
      second.id,
      "--state=done",
    );

    const amended = (await protomatic("remarks", project.folder)).stdout;

    expect(amended).toContain("twice");

    expect(amended).not.toContain("The bar hides");

    await protomatic(
      "answer",
      join(project.folder, "tool"),
      first.id,
      "--state=done",
    );

    await comment("document.querySelector('h1')", " Italic");

    await send();

    expect((await waitForSend()).stdout).not.toContain("on Protomatic");
  },
);

test("an unsent comment that cannot be read stays in the page, others being sent", async () => {
  await open(project.address);

  const prefix = `protomatic:${new URL("@protomatic/", project.address).href}:`;

  const visit = { id: "visit", session: "session" };

  const older = {
    comment: {
      id: "older",
      visit: "visit",
      confident: "Said long ago",
    },
    visit,
    session: {
      id: "session",
    },
  };

  await page.evaluate(
    `localStorage.setItem(${JSON.stringify(`${prefix}broken`)}, "{ words"); localStorage.setItem(${JSON.stringify(`${prefix}older`)}, ${JSON.stringify(JSON.stringify(older))});`,
  );

  await reload();

  await expect
    .poll(() => page.evaluate("JSON.stringify(Object.entries(localStorage))"))
    .toBe(JSON.stringify([[`${prefix}broken`, "{ words"]]));

  expect(await readComments()).toMatchObject([
    {
      id: "older",
      confident: "Said long ago",
      reactions: [],
    },
  ]);
});

test("a comment the server refuses holds back no other, however long", async () => {
  await open(project.address);

  await page.evaluate(`(() => {
    const ask = window.fetch;
    window.fetch = async (url, options) => {
      const text = await new Response(options?.body).text();
      return text.includes("Refused") ? new Response(null, { status: 400 }) : ask(url, options);
    };
  })()`);

  await comment("document.querySelector('h1')", "Refused");

  await page.press("Escape");

  await comment("document.querySelector('a')", "Taken");

  await expect
    .poll(() => page.evaluate(`${editor}.querySelector('footer').textContent`))
    .toContain("Saved");

  expect(await readComments()).toMatchObject([{ confident: "Taken" }]);

  const [{ id }] = await readComments();

  await answer([id], "taken", "On it");

  await expect
    .poll(() => page.evaluate(`${editor}.textContent`))
    .toContain("On it");

  await page.evaluate(`${field("Unsure")}.focus()`);

  await page.call("Input.insertText", { text: repeat("long ", 14_000) });

  await expect
    .poll(async () => (await readComments())[0].unsure.length)
    .toBe(70_000);
});

test("a comment is saved though the browser has no room to keep it", async () => {
  await open(project.address);

  await page.evaluate(`(() => {
    for (let size = 2 ** 22, key = 0; size >= 1; key += 1) {
      try {
        localStorage.setItem("full" + key, "x".repeat(size));
      } catch {
        size = Math.floor(size / 2);
      }
    }
  })()`);

  await comment("document.querySelector('h1')", "Kept");

  await expect.poll(readComments).toMatchObject([{ confident: "Kept" }]);
});

test("a Send right after a comment waits for what the project adds to it", async () => {
  await open(project.address);

  await page.evaluate(
    "window.protomatic = { comment: () => new Promise((done) => { window.tellFacts = () => done({ step: 1 }); }) }",
  );

  await comment("document.querySelector('h1')", "Quick");

  await openBar();

  await page.click(buttonNamed("Send 1"));

  await expect.poll(readComments).toMatchObject([{ draft: false }]);

  await expect(readFile(join(project.folder, "sent.json"))).rejects.toThrow(
    "ENOENT",
  );

  await page.evaluate("window.tellFacts()");

  await expect.poll(() => page.evaluate(outcome)).toContain("Sent at");

  expect(await readComments()).toMatchObject([
    {
      facts: { step: 1 },
    },
  ]);
});

test("a comment emptied then opened again from its mark is gone, rather than written in for nothing", async () => {
  const mark = `${layer}.shadowRoot.querySelector('.mark')`;

  await open(project.address);

  await comment("document.querySelector('h1')", "Hasty");

  await page.press("Escape");

  await page.click(mark);

  await page.evaluate(
    `(() => { const area = ${field("Confident")}; area.value = ""; area.dispatchEvent(new Event("input", { bubbles: true })); })()`,
  );

  await page.click(mark);

  expect(await page.evaluate(`${editor} === null`)).toBe(true);

  await expect.poll(readComments).toEqual([]);
});

test("a remark the server does not take is told and kept until it does", async () => {
  await mkdir(join(project.folder, "tool"), { recursive: true });

  await writeFile(join(project.folder, "tool/comments.json"), "{ broken");

  await open(project.address);

  await choose("On Protomatic");

  await page.call("Input.insertText", { text: "Too slow" });

  await expect
    .poll(() => page.evaluate(`${editor}.querySelector('footer').textContent`))
    .toContain("the server did not take this remark");

  await page.press("Escape");

  await reload();

  await expect
    .poll(() => {
      return page.evaluate(status);
    })
    .toContain("1 remark on Protomatic not saved");

  await choose("1 remark on Protomatic not saved");

  expect(await page.evaluate(`${editor}.querySelector('textarea').value`)).toBe(
    "Too slow",
  );

  await rm(join(project.folder, "tool/comments.json"));

  await reload();

  await expect.poll(readRemarks).toMatchObject([{ text: "Too slow" }]);
});

test("a page's marked buttons are offered in the bar as the page has them, and no longer in the page", async () => {
  await page.call("Page.navigate", { url: project.address });

  await expect.poll(() => page.evaluate(status)).toBe("0 comments");

  await page.evaluate(`(() => {
    const band = document.createElement("div");
    band.innerHTML = '<button data-protomatic-control>Restart</button><button data-protomatic-control hidden>Secret</button><select data-protomatic-control></select>';
    band.firstChild.addEventListener("click", () => {
      window.restarted = (window.restarted ?? 0) + 1;
      band.innerHTML = band.innerHTML;
    });
    document.body.append(band);
  })()`);

  await openBar();

  await page.point(buttonNamed("More"));

  const offered = `[...${nested}.querySelectorAll('button')].slice(1, -2).map((button) => button.textContent + (button.disabled ? ' (disabled)' : ''))`;

  await expect.poll(() => page.evaluate(offered)).toEqual(["Restart"]);

  expect(
    await page.evaluate(
      "[...document.querySelectorAll('[data-protomatic-control]')].map((control) => control.checkVisibility())",
    ),
  ).toEqual([false, false, true]);

  await choose("Restart");

  expect(await page.evaluate("window.restarted")).toBe(1);

  await openBar();

  await page.point(buttonNamed("More"));

  await page.evaluate(`(() => {
    const [restart, secret] = document.querySelectorAll("button[data-protomatic-control]");
    restart.firstChild.data = "Start over";
    restart.disabled = true;
    secret.hidden = false;
  })()`);

  await expect
    .poll(() => page.evaluate(offered))
    .toEqual(["Start over (disabled)", "Secret"]);

  await page.evaluate(
    "document.querySelectorAll('button[data-protomatic-control]').forEach((button) => button.style.visibility = 'hidden')",
  );

  await expect.poll(() => page.evaluate(offered)).toEqual([]);
});

test("typing with Alt held in a text field presses no shortcut", async () => {
  await open(project.address);

  await page.evaluate(`(() => {
    const root = document.querySelector("price-tag").shadowRoot;
    root.innerHTML = "<input>";
    root.querySelector("input").focus();
  })()`);

  await page.press("KeyC", {
    key: "ç",
    alt: true,
    text: "ç",
  });

  expect(
    await page.evaluate(
      "document.querySelector('price-tag').shadowRoot.querySelector('input').value",
    ),
  ).toBe("ç");

  expect(await page.evaluate(isPicking)).toBe(false);

  await comment("document.querySelector('h1')", "a");

  await page.press("Digit1", {
    key: "{",
    alt: true,
    text: "{",
  });

  expect(await page.evaluate(`${field("Confident")}.value`)).toBe("a{");

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        confident: "a{",
        reactions: [],
        draft: false,
      },
    ]);
  });
});

test("a reload right after typing loses nothing, even while the server saves nothing", async () => {
  await open(project.address);

  await mkdir(project.folder, { recursive: true });

  await writeFile(join(project.folder, "comments.json"), "{ broken");

  await comment("document.querySelector('h1')", "First");

  await reload();

  await vi.waitFor(async () => {
    expect(await page.evaluate(`${field("Confident")}?.value`)).toBe("First");
  });

  await page.evaluate(`${field("Unsure")}.focus()`);

  await page.call("Input.insertText", { text: "Second" });

  await reload();

  await vi.waitFor(async () => {
    expect(
      await page.evaluate(
        `[${field("Confident")}?.value, ${field("Unsure")}?.value]`,
      ),
    ).toEqual(["First", "Second"]);
  });
});

test(
  "a commented step is reached again in the agent's browser, its state kept out of the comments",
  { timeout: 30_000 },
  async () => {
    await writeFile(
      join(project.root, "flow.html"),
      `<!doctype html><title>Flow</title><main></main><script>
      const [{ type }] = performance.getEntriesByType("navigation");
      if (type !== "reload") sessionStorage.removeItem("step");
      const step = () => sessionStorage.getItem("step") ?? "0";
      const draw = () => { document.querySelector("main").innerHTML = "<p>Step " + step() + "</p><button>Next</button>"; };
      addEventListener("click", ({ target }) => { if (target.localName === "button") { sessionStorage.setItem("step", Number(step()) + 1); draw(); } });
      draw();
    </script>`,
    );

    const address = new URL("flow.html?plan=a#sum", project.address).href;

    await open(address);

    await page.evaluate(`(() => {
      localStorage.setItem("secret", "kept-apart");
      localStorage.setItem("shop.auth.42", "never-kept");
      sessionStorage.setItem("token", "never-kept");
    })()`);

    await page.click("document.querySelector('button')");

    await page.click("document.querySelector('button')");

    await comment("document.querySelector('p')", "Too small");

    await vi.waitFor(async () => {
      expect(await page.evaluate(status)).toBe("1 comment");
    });

    await send();

    const [{ id, window: size }] = await readComments();

    const { states } = JSON.parse(
      await readFile(join(project.folder, "sources.json"), "utf-8"),
    );

    const kept = join(states, `${id}.json`);

    await vi.waitFor(async () => {
      expect((await stat(kept)).mode & 0o077).toBe(0);
    });

    expect(
      await readFile(join(project.folder, "comments.json"), "utf-8"),
    ).not.toContain("kept-apart");

    expect(JSON.parse(await readFile(kept, "utf-8"))).toMatchObject({
      session: { step: "2" },
      local: { secret: "kept-apart" },
      leftOut: ["token", "shop.auth.42"],
    });

    expect(await readFile(kept, "utf-8")).not.toContain("never-kept");

    const without = "without the storage the project keeps private (token, shop.auth.42)";

    expect((await printOpen()).stdout).toContain(without);

    await waitForSend();

    await page.call("Page.navigate", { url: "about:blank" });

    expect((await checkEdit()).stdout).toContain(without);

    expect((await fetch(new URL(`/@fs${kept}`, project.address))).status).toBe(
      403,
    );

    const folder = await mkdtemp(join(tmpdir(), "protomatic-agent-"));

    const protomatic = runIn(folder);

    async function readStep(): Promise<unknown> {
      const { stdout } = await protomatic(
        "browser",
        "-s=steps",
        "--raw",
        "eval",
        "() => [document.querySelector('p').textContent, location.href, localStorage.getItem('secret'), innerWidth, document.querySelector('protomatic-layer')]",
      );

      return JSON.parse(stdout);
    }

    onTestFinished(async () => {
      await protomatic("browser", "-s=steps", "close");

      await rm(folder, { recursive: true });
    }, closingLimit);

    expect(
      (await protomatic("step", project.folder, id, "-s=steps")).stdout,
    ).toContain(without);

    const reached = ["Step 2", address, "kept-apart", size.width, null];

    expect(await readStep()).toEqual(reached);

    await protomatic("browser", "-s=steps", "click", "button");

    await protomatic("step", project.folder, id, "-s=steps");

    expect(await readStep()).toEqual(reached);

    await rm(kept);

    const { stdout } = await protomatic("step", project.folder, id, "-s=steps");

    expect(stdout).toContain(`The state of ${id} is missing`);

    expect(await readStep()).toEqual([
      "Step 0",
      address,
      null,
      size.width,
      null,
    ]);
  },
);

test(
  "a step reopening on another page says so, and one whose address the page rewrites does not",
  { timeout: 60_000 },
  async () => {
    const askSignIn: Plugin = {
      name: "ask-sign-in",
      configureServer({ middlewares }) {
        middlewares.use("/held.png", (_, response) => {
          setTimeout(() => response.writeHead(404).end(), 1000);
        });

        middlewares.use("/account.html", (request, response, next) => {
          if (includes(request.headers.cookie ?? "", "customer=")) {
            next();
          } else {
            response.writeHead(302, { location: "/login.html" }).end();
          }
        });
      },
    };

    function leaveFor(address: string): string {
      return `{ document.querySelector("h1")?.remove(); setTimeout(() => location.replace("${address}"), 200); }`;
    }

    function guarded(leave: string): string {
      return `<!doctype html><title>Guarded</title><h1>Orders</h1><script>if (!document.cookie.includes("customer=")) ${leave}</script>`;
    }

    await project.stop();

    project = await startProject({
      page: shop,
      files: {
        "account.html": "<!doctype html><title>Account</title><h1>Orders</h1>",
        "late.html": guarded(leaveFor("/hop.html")),
        "hop.html": `<!doctype html><title>Hop</title><script>${leaveFor("/login.html")}</script>`,
        "loading.html": `${guarded(leaveFor("/login.html"))}<img src="/held.png">`,
        "routed.html": guarded("history.replaceState(null, '', '/sign-in')"),
        "login.html": "<!doctype html><title>Sign in</title><p>Email</p>",
      },
      server: {
        cors: {},
      },
      before: askSignIn,
    });

    await page.call("Page.navigate", { url: project.address });

    await expect.poll(() => page.evaluate(status)).toBe("0 comments");

    await page.evaluate("document.cookie = 'customer=42'");

    for (const name of ["account", "late", "loading", "routed"]) {
      const url = new URL(`${name}.html`, project.address).href;

      await page.call("Page.navigate", { url });

      await expect
        .poll(() => page.evaluate(`location.href + ' ' + ${status}`))
        .toMatch(new RegExp(raw`${name}\.html \d comments?$`, "u"));

      await comment("document.querySelector('h1')", name);

      await page.press("Escape");

      await vi.waitFor(async () => {
        expect((await readComments()).at(-1)).toMatchObject({
          confident: name,
          draft: false,
        });
      });
    }

    await send();

    await waitForSend();

    await page.call("Page.navigate", { url: "about:blank" });

    const login = `${new URL("login.html", project.address).href} (“Sign in”)`;

    const signIn = `${new URL("sign-in", project.address).href} (“Guarded”)`;

    const { stdout } = await checkEdit();

    expect(split(stdout, "reopens on another page")).toHaveLength(4);

    expect(split(stdout, login)).toHaveLength(4);

    expect(stdout).toContain(`which the page then made ${signIn}`);

    expect(stdout).not.toContain("does not show there now");

    const ids = (await readComments()).map(({ id }: { id: string }) => id);

    const folder = await mkdtemp(join(tmpdir(), "protomatic-agent-"));

    const protomatic = runIn(folder);

    onTestFinished(async () => {
      await protomatic("browser", "-s=elsewhere", "close");

      await rm(folder, { recursive: true });
    }, closingLimit);

    const told: string[] = [];

    for (const id of ids) {
      const step = await protomatic("step", project.folder, id, "-s=elsewhere");

      told.push(step.stdout);
    }

    expect(told).toEqual([
      expect.stringContaining(`reopens on another page: ${login}`),
      expect.stringContaining(`reopens on another page: ${login}`),
      expect.stringContaining(`reopens on another page: ${login}`),
      expect.stringMatching(
        /^On the step of .+\nThe page then made its address \S+sign-in /u,
      ),
    ]);
  },
);

test("a text written first is kept until its element is picked, the page not told of the focus it lost", async () => {
  await open(project.address);

  const openMenu = `(() => {
    const menu = document.createElement("nav");
    menu.innerHTML = "<button>Sizes</button><button>Colors</button>";
    document.querySelector("h1").after(menu);
    menu.addEventListener("focusout", ({ relatedTarget }) => {
      if (!menu.contains(relatedTarget)) menu.remove();
    });
    menu.firstChild.focus();
  })()`;

  const menuItem = "document.querySelector('nav button')";

  function call() {
    return page.press("Space", { key: " ", alt: true });
  }

  function submit() {
    return page.press("Enter", { key: "Enter", ctrl: true });
  }

  const focused = `${layer}.shadowRoot.activeElement?.firstChild?.data`;

  const isPlaced = `${outline}?.classList.contains('placed')`;

  await page.evaluate(openMenu);

  await call();

  expect(await page.evaluate(isDrafting)).toBe(true);

  await page.call("Input.insertText", { text: "Too many" });

  await submit();

  expect(await page.evaluate(isPicking)).toBe(true);

  expect(await page.evaluate(bar)).toBeNull();

  await page.press("Escape");

  await reload();

  await page.evaluate(openMenu);

  await call();

  expect(await page.evaluate(`${draft}.value`)).toBe("Too many");

  await page.click(buttonNamed("Pick"));

  await page.point(menuItem);

  expect(await page.evaluate(outlined)).toBe("Too manybutton “Sizes”");

  await page.click(menuItem);

  expect(await page.evaluate(focused)).toBe("Confident");

  expect(await page.evaluate(outlined)).toBe("Too manybutton “Sizes”");

  expect(await page.evaluate(isPlaced)).toBe(false);

  await page.press("Enter", { text: "\r" });

  expect(await page.evaluate(isPlaced)).toBe(true);

  await page.evaluate(
    `${outline}.getAnimations().forEach((sign) => sign.finish())`,
  );

  await vi.waitFor(async () => {
    expect(await page.evaluate(outlined)).toBeUndefined();
  });

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        element: { tag: "button", text: "Sizes" },
        confident: "Too many",
        draft: false,
      },
    ]);
  });

  expect(await page.evaluate(editor)).toBeNull();

  expect(await page.evaluate("window.reached")).not.toContain("click");

  await page.evaluate("document.querySelector('li button').focus()");

  expect(await page.evaluate("document.querySelector('nav')")).toBeNull();

  await page.evaluate(`
    globalThis.losses = 0;
    document.querySelector("li button").addEventListener("blur", () => losses++);
  `);

  await call();

  await call();

  await page.evaluate("document.querySelector('li button').focus()");

  await page.evaluate("document.querySelector('a').focus()");

  expect(await page.evaluate("losses")).toBe(1);

  await call();

  expect(await page.evaluate(`${draft}.value`)).toBe("");

  await page.call("Input.insertText", { text: "Left" });

  await submit();

  await page.click("document.querySelector('h1')");

  await page.press("Escape");

  await call();

  await page.call("Input.insertText", { text: "Whole" });

  await page.click(buttonNamed("Page"));

  expect(await page.evaluate(`${field("Confident")}.value`)).toBe("Whole");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        confident: "Too many",
      },
      {
        element: { tag: "h1" },
        confident: "Left",
      },
      {
        element: null,
        confident: "Whole",
      },
    ]);
  });
});

test("a component of the page is told the focus it lost to the layer once another of its elements takes it", async () => {
  await open(project.address);

  const within = "document.querySelector('price-tag').shadowRoot";

  await page.evaluate(`(() => {
    const root = ${within};
    window.heard = [];
    root.innerHTML = "<button>One</button><button>Two</button>";
    for (const type of ["focusin", "focusout"]) {
      root.addEventListener(type, ({ target }) => {
        window.heard.push(type + " " + target.textContent);
      });
    }
    root.firstChild.focus();
  })()`);

  await page.press("Space", { key: " ", alt: true });

  expect(await page.evaluate(isDrafting)).toBe(true);

  expect(await page.evaluate("window.heard")).toEqual(["focusin One"]);

  await page.evaluate(`${within}.lastChild.focus()`);

  expect(await page.evaluate("window.heard")).toEqual([
    "focusin One",
    "focusout One",
    "focusin Two",
  ]);
});

test("a comment shows on its variant alone, or in the container naming it, and is listed once that variant is gone", async () => {
  await project.stop();

  project = await startProject({
    page: `<!doctype html>
<title>Cups</title>
<h1>Cups</h1>
<main></main>
<section data-protomatic-variant="B"><b>Cup</b></section>
<script type="module">
  window.declare = (names) => {
    window.protomatic = {
      variants: names.map((name) => ({ name, principle: "Layout " + name })),
      applyVariant: async ({ name }) => {
        await new Promise((done) => setTimeout(done));
        await window.late;
        document.querySelector("main").innerHTML = "<b>Cup</b>";
        document.querySelector("main").className = name;
        window.drawn?.push(name);
      },
    };
  };
  declare(["B", "A"]);
</script>`,
    server: {
      cors: {},
    },
  });

  const marks = `${layer}.shadowRoot.querySelectorAll('.mark').length`;

  const shown = "document.querySelector('main').className";

  const list = `${layer}.shadowRoot.querySelector('.list').innerText`;

  function entryUnder(title: string): string {
    return `[...${layer}.shadowRoot.querySelectorAll('.list h2')].find((each) => each.textContent === '${title}').nextElementSibling`;
  }

  await open(`${project.address}?protomatic-variant=A`);

  await comment("document.querySelector('main b')", "Of A");

  await page.press("Escape");

  await openBar();

  await page.click(buttonNamed("Page"));

  await page.call("Input.insertText", { text: "All of A" });

  await page.press("Escape");

  expect(await page.evaluate(status)).toBe("2 comments");

  await page.press("Digit1", { alt: true });

  await expect.poll(() => page.evaluate(shown)).toBe("B");

  await expect.poll(() => page.evaluate(status)).toBe("0 comments");

  expect(await page.evaluate(marks)).toBe(0);

  await openBar();

  await page.click(buttonNamed("Page"));

  expect(await page.evaluate(`${field("Confident")}.value`)).toBe("");

  await page.press("Escape");

  await page.evaluate(
    "window.drawn = []; window.late = new Promise((done) => { window.draw = done; }); 0",
  );

  await toggleList();

  await page.click(entryUnder("This page, variant A"));

  await page.press("Digit1", { alt: true });

  await page.evaluate("window.draw(); window.late = undefined; 0");

  await expect.poll(() => page.evaluate("window.drawn")).toEqual(["A", "B"]);

  expect(await page.evaluate(editor)).toBeNull();

  await toggleList();

  await page.click(entryUnder("This page, variant A"));

  await expect
    .poll(() => page.evaluate(`${field("Confident")}?.value`))
    .toBe("Of A");

  expect(await page.evaluate(shown)).toBe("A");

  expect(await page.evaluate("location.search")).toBe("?protomatic-variant=A");

  expect(await page.evaluate(marks)).toBe(1);

  await page.press("Escape");

  await comment("document.querySelector('section b')", "Of B");

  await page.press("Escape");

  expect(await page.evaluate(marks)).toBe(2);

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain("on variant A");

  expect(stdout).toContain("on variant B");

  const saved = await readComments();

  expect(saved).toMatchObject([
    { confident: "Of A", variant: "A" },
    { confident: "All of A", variant: "A" },
    { confident: "Of B", variant: "B" },
  ]);

  await page.evaluate("declare(['B', 'C'])");

  await expect.poll(() => page.evaluate(status)).toBe("1 comment");

  expect(await page.evaluate(marks)).toBe(1);

  await answer([saved[0].id], "awaiting", "Which cup?");

  await toggleList();

  await expect.poll(() => page.evaluate(list)).toContain("Which cup?");

  expect(await page.evaluate(list)).toContain("left on variant A, now gone");

  await page.click(entryUnder("This page, their variant gone"));

  expect(await page.evaluate(`${editor}.innerText`)).toContain("Which cup?");

  expect(await page.evaluate(shown)).toBe("B");

  await page.press("Escape");

  await page.evaluate("window.protomatic = {}");

  await expect.poll(() => page.evaluate(status)).toBe("3 comments");

  await page.evaluate("location.assign('/other')");

  await expect.poll(() => page.evaluate(shown)).toBe("B");

  await expect.poll(() => page.evaluate(status)).toBe("3 comments");

  await toggleList();

  await page.click(entryUnder("/"));

  await expect
    .poll(() => page.evaluate(`${field("Confident")}?.value`))
    .toBe("Of A");

  expect(await page.evaluate("location.pathname + location.search")).toBe(
    "/?protomatic-variant=A",
  );

  expect(await page.evaluate(shown)).toBe("A");
});

test("a variant is shown by its place from a closed bar, or as a link in the bar, the page keeping its scroll and what is written", async () => {
  await project.stop();

  project = await startProject({
    page: `<!doctype html>
<title>Cups</title>
<main></main>
<script type="module">
  window.pressed = [];
  addEventListener("keydown", ({ code }) => pressed.push(code));
  const heights = { A: 3000, B: 1200, C: 3000 };
  window.protomatic = {
    variants: ["A", "B", "C"].map((name) => ({ name, principle: "Layout " + name })),
    applyVariant: async ({ name }) => {
      document.querySelector("main").innerHTML = "";
      await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
      await window.late;
      document.querySelector("main").innerHTML = "<b style='display: block; height: " + heights[name] + "px'>" + name + "</b>";
    },
  };
</script>`,
    server: {
      cors: {},
    },
  });

  const shown = "document.querySelector('main').textContent";

  const sign = `${handle}.textContent`;

  function show(digit: number) {
    return page.press(`Digit${digit}`, { alt: true });
  }

  function expectShown(name: string) {
    return expect.poll(() => page.evaluate(shown)).toBe(name);
  }

  await open(project.address);

  await expectShown("A");

  const size = `${handle}.offsetWidth + "×" + ${handle}.offsetHeight`;

  expect(await page.evaluate(size)).toBe("22×22");

  expect(await page.evaluate(sign)).toBe("1");

  await page.evaluate("window.isSame = true; scrollTo(0, 1500)");

  await show(2);

  await expectShown("B");

  expect(await page.evaluate(sign)).toBe("2");

  expect(await page.evaluate(bar)).toBeNull();

  await show(0);

  await expectShown("A");

  await expect.poll(() => page.evaluate("scrollY")).toBe(1500);

  await page.evaluate(
    "window.late = new Promise((done) => { window.draw = done; }); 0",
  );

  await show(2);

  await expect.poll(() => page.evaluate("scrollY")).toBe(0);

  await show(3);

  await page.evaluate("window.draw(); window.late = undefined; 0");

  await expectShown("C");

  await expect.poll(() => page.evaluate("scrollY")).toBe(1500);

  await show(1);

  await expectShown("A");

  await expect.poll(() => page.evaluate("scrollY")).toBe(1500);

  await show(9);

  expect(await page.evaluate("window.pressed.splice(0)")).toEqual(["Digit9"]);

  await comment("document.querySelector('main b')", "Kept");

  await page.press("Digit3", {
    key: "#",
    alt: true,
    text: "#",
  });

  expect(await page.evaluate(`${field("Confident")}.value`)).toBe("Kept#");

  await openBar();

  await page.point(buttonNamed("Variant: A"));

  await page.click(buttonNamed("B: Layout B"), "middle");

  await expect
    .poll(() => browser.addresses())
    .toContainEqual(expect.stringContaining("protomatic-variant=B"));

  expect(await page.evaluate(shown)).toBe("A");

  await page.click(buttonNamed("C: Layout C"));

  await expectShown("C");

  expect(await page.evaluate(sign)).toBe("3");

  expect(await page.evaluate("window.isSame")).toBe(true);

  expect(await page.evaluate(`${field("Confident")}.value`)).toBe("Kept#");

  await reload();

  await expect
    .poll(() => page.evaluate(`${field("Confident")}?.value`))
    .toBe("Kept#");

  await expectShown("C");

  await page.press("Escape");

  await page.evaluate("window.pressed.length = 0; window.protomatic = {}");

  await show(1);

  expect(await page.evaluate("window.pressed")).toEqual(["Digit1"]);

  expect(await page.evaluate(sign)).toBe("◦");

  await openBar();

  expect(await page.evaluate(`${bar}.innerText`)).not.toContain("Variant");
});

test("a variant is kept or dropped from its switcher, changed or taken back there, and a report opens on the verdicts", async () => {
  await project.stop();

  project = await startProject({
    page: `<!doctype html>
<title>Cups</title>
<main></main>
<script type="module">
  window.protomatic = {
    variants: ["A", "B", "C"].map((name) => ({ name, principle: "Layout " + name })),
    applyVariant: ({ name }) => { document.querySelector("main").textContent = name; },
  };
</script>`,
    server: {
      cors: {},
    },
  });

  const menu = `${nested}.innerText`;

  async function openVariants(name: string): Promise<void> {
    await openBar();

    await page.point(buttonNamed(`Variant: ${name}`));
  }

  async function judge(choice: string, name: string): Promise<void> {
    await openVariants(name);

    await page.click(buttonNamed(`${choice} ${name}`));
  }

  await open(project.address);

  await judge("Drop", "A");

  await judge("Keep", "A");

  await openVariants("A");

  expect(await page.evaluate(menu)).toContain("A: Layout A — Keep");

  await page.click(buttonNamed("Keep A, with a text"));

  await page.call("Input.insertText", { text: "Calm" });

  await page.press("Escape");

  await page.press("Digit2", { alt: true });

  await judge("Drop", "B");

  await page.press("Digit3", { alt: true });

  await judge("Keep", "C");

  await judge("Keep", "C");

  await openVariants("C");

  expect(await page.evaluate(menu)).toMatch(
    /A: Layout A — Keep[^]*B: Layout B — Drop[^]*C: Layout C(?! —)/u,
  );

  await page.press("Escape");

  await page.press("Escape");

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain(
    `Variants of /, by the verdicts of their author:
- Kept: A; confident: Calm
- Dropped: B
- Without a verdict: C. Not dropped: ask their author.`,
  );

  expect(stdout.indexOf("Variants of /")).toBeLessThan(stdout.indexOf("## 1."));

  const {
    stdout: passedOn,
  } = await runIn(project.folder)("wait", project.folder, "--passed-on");

  expect(passedOn).toContain("- Kept: A; confident: Calm");

  expect(await readComments()).toMatchObject([
    {
      element: null,
      variant: "A",
      verdict: { choice: "keep", among: ["A", "B", "C"] },
    },
    {
      variant: "B",
      verdict: { choice: "drop" },
    },
  ]);
});

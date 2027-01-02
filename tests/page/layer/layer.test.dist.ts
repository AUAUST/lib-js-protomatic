import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import { expect, test, vi } from "vitest";

import { join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { max } from "@auaust/toolkit/math";

import {
  bar,
  editor,
  foot,
  handle,
  isPicking,
  layer,
  nested,
  outline,
  panel,
  status,
} from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { holdPhone } from "#tests/helpers/holdPhone.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { openBar, choose, comment, reload, open, send } = shop;

test("a page Vite serves holds the layer once and sends", async () => {
  await open(shop.project.address);

  expect(
    await shop.page.evaluate(
      "document.querySelectorAll('protomatic-layer').length",
    ),
  ).toBe(1);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  expect(await shop.page.evaluate(`${buttonNamed("Send")}.disabled`)).toBe(
    true,
  );
});

test("the layer tells the version and the commit it was built from", async () => {
  await open(shop.project.address);

  expect(
    await shop.page.evaluate(`JSON.parse(${layer}.dataset.build)`),
  ).toEqual({
    version: expect.stringMatching(/^\d+\.\d+\.\d+/u),
    code: {
      commit: expect.stringMatching(/^[0-9a-f]{40}$/u),
      changed: expect.any(Boolean),
    },
  });
});

test("the layer outlives a replaced body and works inside a modal dialog", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(`(() => {
    const body = document.createElement("body");
    body.innerHTML = "<dialog style='transform: scale(.5)'>Open</dialog>";
    document.body.replaceWith(body);
    body.querySelector("dialog").showModal();
  })()`);

  await comment("document.querySelector('dialog')", "Close it");

  await send();

  expect(await shop.page.evaluate("window.reached")).toEqual([]);

  await shop.page.evaluate(`document.querySelector("dialog").remove()`);

  expect(await shop.page.evaluate(`${layer}.parentElement.localName`)).toBe(
    "html",
  );
});

test.each([
  ["manual", "document.body"],
  ["auto", "document.body"],
  ["hint", "document.body"],
  ["manual", "document.querySelector('price-tag').shadowRoot"],
  ["auto", "document.querySelector('price-tag').shadowRoot"],
])(
  "the layer stays over the %s popover opened in %s, which stays open and is commented",
  async (kind, within) => {
    const isOpen = `window.card.matches(":popover-open")`;

    await open(shop.project.address);

    await shop.page.evaluate(`{
    const querySelector = document.querySelector.bind(document);
    const tag = querySelector("price-tag").shadowRoot;
    document.querySelector = (selector) => querySelector(selector) ?? tag.querySelector(selector);
    window.card = document.createElement("div");
    card.popover = "${kind}";
    card.style = "width: 100vw; height: 100vh; border: 0";
    card.innerHTML = "<p>Card</p>";
  }`);

    await comment("document.querySelector('h1')", "Larger");

    await shop.page.evaluate(`{
    window.area = ${layer}.shadowRoot.activeElement;
    area.setSelectionRange(2, 2);
    ${within}.append(card);
    card.showPopover();
  }`);

    const isAbove = `(() => {
    const { x, y } = (${foot}).getBoundingClientRect();
    let element = document.elementFromPoint(x + 5, y + 5);
    while (element.shadowRoot && element !== ${layer}) element = element.shadowRoot.elementFromPoint(x + 5, y + 5);
    return element === ${layer};
  })()`;

    await expect.poll(() => shop.page.evaluate(isAbove)).toBe(true);

    await shop.page.call("Input.insertText", { text: "X" });

    expect(await shop.page.evaluate("window.area.value")).toBe("LaXrger");

    await shop.page.evaluate("card.hidePopover(), card.showPopover()");

    await expect.poll(() => shop.page.evaluate(isAbove)).toBe(true);

    await shop.page.click(foot);

    expect(await shop.page.evaluate(isOpen)).toBe(true);

    await comment("card.firstChild", "Narrower");

    expect(await shop.page.evaluate(panel)).toContain("Card");

    expect(await shop.page.evaluate(isOpen)).toBe(true);
  },
);

test("a page showing its popover again at each one shown leaves the menus of the layer to a phone", async () => {
  await holdPhone(shop.page);

  await open(shop.project.address);

  await shop.page.evaluate(`{
    document.body.insertAdjacentHTML("beforeend", "<div popover=manual style='width: 100vw; height: 100vh'>Card</div>");
    window.raised = 0;
    const card = document.querySelector("[popover=manual]");
    document.addEventListener("toggle", ({ target }) => {
      if (target !== card) {
        raised++;
        card.hidePopover();
        card.showPopover();
      }
    }, { capture: true });
    card.showPopover();
  }`);

  await shop.page.tap(handle);

  await shop.page.tap(buttonNamed("Page"));

  await expect.poll(() => shop.page.evaluate(`${editor} !== null`)).toBe(true);

  expect(await shop.page.evaluate("window.raised")).toBe(0);
});

test("a page from another origin loads the layer with Vite's client", async () => {
  const pages = createServer((_, response) => {
    response.setHeader("Content-Type", "text/html");

    response.end(
      `<!doctype html><style>:not(html) { display: none !important }</style><script type="module" src="${shop.project.address}@vite/client"></script>`,
    );
  });

  await new Promise<void>((resolve) => {
    pages.listen(0, resolve);
  });

  const { port } = pages.address() as AddressInfo;

  await open(`http://localhost:${port}/`);

  await openBar();

  await shop.page.click(buttonNamed("Page"));

  await shop.page.call("Input.insertText", { text: "Empty" });

  await send();

  pages.closeAllConnections();
  pages.close();
});

test("nothing of the layer runs under the scrollbar of its page, nor a menu over the outcome of a Send", async () => {
  function edgesOf(
    expression: string,
  ): Promise<{ top: number; right: number; bottom: number }> {
    return shop.page.evaluate(`${expression}.getBoundingClientRect().toJSON()`);
  }

  await open(shop.project.address);

  await shop.page.evaluate(`document.head.insertAdjacentHTML(
    "beforeend",
    "<style>html::-webkit-scrollbar { width: 40px } body { height: 300vh }</style>",
  )`);

  const edge = await shop.page.evaluate<number>(
    "document.documentElement.clientWidth",
  );

  expect(edge).toBe(await shop.page.evaluate("innerWidth - 40"));

  await comment("document.querySelector('h1')", "Larger");

  await shop.page.press("Escape");

  await shop.page.drag(handle, { x: 500, y: 500 });

  await send();

  await shop.page.point(buttonNamed("More"));

  await expect.poll(() => shop.page.evaluate(`Boolean(${nested})`)).toBe(true);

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

test("the panels of the layer and those the page marks are moved, and kept in view", async () => {
  const persona = "document.querySelector('aside')";

  function placeOf(expression: string): Promise<{ x: number; y: number }> {
    return shop.page.evaluate(
      `(({ x, y }) => ({ x, y }))(${expression}.getBoundingClientRect())`,
    );
  }

  await open(shop.project.address);

  const drawPersona = `document.body.insertAdjacentHTML("beforeend", "<aside data-protomatic-movable='persona' style='position: fixed; top: 20px; right: 20px; width: 100px; height: 80px'>Vera</aside>")`;

  await shop.page.evaluate(drawPersona);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(`${persona}.style.cursor`)).toBe("grab");
  });

  const before = await placeOf(persona);

  await shop.page.drag(persona, { x: -120, y: 60 });

  expect(await placeOf(persona)).toEqual({
    x: before.x - 120,
    y: before.y + 60,
  });

  await shop.page.drag(handle, { x: -5000, y: -5000 });

  expect(await placeOf(handle)).toEqual({ x: 8, y: 8 });

  expect(await shop.page.evaluate(bar)).toBeNull();

  await comment("document.querySelector('h1')", "Moved");

  const beside = await placeOf(editor);

  await shop.page.drag(`${editor}.querySelector('h2')`, { x: 50, y: 10 });

  expect(await placeOf(editor)).toEqual({
    x: beside.x + 50,
    y: beside.y + 10,
  });

  await shop.page.press("Escape");

  await reload();

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(status)).toBe("1 comment");
  });

  await shop.page.evaluate(drawPersona);

  await vi.waitFor(async () => {
    expect(await placeOf(persona)).toEqual({
      x: before.x - 120,
      y: before.y + 60,
    });
  });

  expect(await placeOf(handle)).toEqual({ x: 8, y: 8 });
});

test("a page's panel is dragged by the grip it holds now, after each redraw", async () => {
  const persona = "document.querySelector('aside')";

  const grip = `${persona}.querySelector('b')`;

  await open(shop.project.address);

  await shop.page.evaluate(
    `document.body.insertAdjacentHTML("beforeend", "<aside data-protomatic-movable='persona' style='position: fixed; top: 20px; left: 300px'></aside>")`,
  );

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(`${persona}.style.cursor`)).toBe("grab");
  });

  for (const [name, left] of [
    ["Vera", 330],
    ["Marc", 360],
  ] as const) {
    await shop.page.evaluate(
      `${persona}.innerHTML = "<b data-protomatic-grip>${name}</b><p>Buys for a museum</p>"`,
    );

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(`${grip}.style.cursor`)).toBe("grab");
    });

    await shop.page.drag(`${persona}.querySelector('p')`, { x: 0, y: 90 });

    await shop.page.drag(grip, { x: 30, y: 0 });

    expect(
      await shop.page.evaluate(
        `(({ x, y }) => ({ x, y }))(${persona}.getBoundingClientRect())`,
      ),
    ).toEqual({ x: left, y: 20 });
  }

  expect(await shop.page.evaluate(`${persona}.style.cursor`)).toBe("");
});

test("turning off hides the layer and gives the page its controls back, until Alt and Space", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(
    "document.body.insertAdjacentHTML('beforeend', '<button data-protomatic-control>Restart</button>')",
  );

  const isOffered = "document.querySelector('[data-protomatic-control]').checkVisibility()";

  await expect.poll(() => shop.page.evaluate(isOffered)).toBe(false);

  await comment("document.querySelector('h1')", "Larger");

  await choose("Turn off");

  await shop.page.press("KeyC", { alt: true });

  expect(
    await shop.page.evaluate(
      `[${layer}.checkVisibility(), ${isPicking}, ${isOffered}]`,
    ),
  ).toEqual([false, false, true]);

  await shop.page.press("Space", { key: " ", alt: true });

  expect(
    await shop.page.evaluate(
      `[${layer}.checkVisibility(), ${bar} !== null, ${isOffered}]`,
    ),
  ).toEqual([true, true, false]);
});

test("a printed page holds nothing of the layer", async () => {
  await open(shop.project.address);

  const display = `getComputedStyle(${layer}).display`;

  expect(await shop.page.evaluate(display)).toBe("block");

  await shop.page.call("Emulation.setEmulatedMedia", { media: "print" });

  expect(await shop.page.evaluate(display)).toBe("none");

  await shop.page.call("Emulation.setEmulatedMedia", { media: "" });
});

test("a window dragged by its page leaves the layer its presses", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(
    `document.documentElement.style.setProperty("app-region", "drag")`,
  );

  expect(
    await shop.page.evaluate(
      `getComputedStyle(${handle}).getPropertyValue("app-region")`,
    ),
  ).toBe("no-drag");
});

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

function boxOf(expression: string): Promise<Box> {
  return shop.page.evaluate(
    `(({ x, y, width, height }) => ({ x, y, width, height }))(${expression}.getBoundingClientRect())`,
  );
}

const mark = `${layer}.shadowRoot.querySelector('.mark')`;

const heading = "document.querySelector('h1')";

test("pinched and panned, the layer stands in the part of the page seen, then where it stood before", async () => {
  const list = `${layer}.shadowRoot.querySelector('.list')`;

  const isSeen = `(...boxes) => boxes.every((box) => {
    const { left, top, right, bottom } = box.getBoundingClientRect();
    const { offsetLeft, offsetTop, width, height } = visualViewport;
    return left >= offsetLeft - 1 && top >= offsetTop - 1 && right <= offsetLeft + width + 1 && bottom <= offsetTop + height + 1;
  })`;

  function areSeen(...boxes: readonly string[]) {
    return expect
      .poll(() => shop.page.evaluate(`(${isSeen})(${join(boxes, ", ")})`))
      .toBe(true);
  }

  async function pinch(scale: number, pan = 0): Promise<void> {
    await shop.page.call("Emulation.setPageScaleFactor", {
      pageScaleFactor: scale,
    });

    await expect
      .poll(() => shop.page.evaluate("visualViewport.scale"))
      .toBeCloseTo(scale);

    if (pan === 0) {
      return;
    }

    await shop.page.call("Input.synthesizeScrollGesture", {
      x: 100,
      y: 100,
      xDistance: -pan,
      yDistance: -pan,
      speed: 5000,
    });

    await expect
      .poll(() => shop.page.evaluate("visualViewport.offsetLeft"))
      .toBeGreaterThan(0);
  }

  await open(shop.project.address);

  await comment(heading, "Seen");

  const panel = await boxOf(editor);

  const resting = await boxOf(handle);

  await pinch(1.2);

  await areSeen(handle, editor, `${outline}.firstChild`);

  await pinch(1);

  await expect.poll(() => boxOf(handle)).toEqual(resting);

  await expect.poll(() => boxOf(editor)).toEqual(panel);

  await shop.page.drag(`${editor}.querySelector('h2')`, { x: 300, y: 100 });

  const dragged = await boxOf(editor);

  await pinch(1.2);

  await areSeen(editor);

  await pinch(1);

  await expect.poll(() => boxOf(editor)).toEqual(dragged);

  await shop.page.press("Escape");

  await pinch(1.5, 30);

  await areSeen(handle, mark);

  await shop.page.evaluate(`${handle}.click()`);

  await areSeen(handle, bar);

  await shop.page.evaluate(
    `${buttonNamed("More")}.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }))`,
  );

  await areSeen(bar, nested);

  await shop.page.evaluate(`${buttonNamed("1 comment")}.click()`);

  await areSeen(list);

  await pinch(1);

  await expect.poll(() => boxOf(handle)).toEqual(resting);
});

const target = "document.querySelector('li span')";

test.for(["before", "after"])(
  "a zoom of the root element set %s the layer starts leaves it at its size and place",
  async (moment) => {
    await open(shop.project.address);

    await comment(target, "Zoomed");

    await shop.page.press("Escape");

    const { width } = await boxOf(handle);

    async function zoom(): Promise<void> {
      await shop.page.evaluate("document.documentElement.style.zoom = 1.5");
    }

    if (moment === "before") {
      const added = await shop.page.call(
        "Page.addScriptToEvaluateOnNewDocument",
        {
          source: "new MutationObserver((_, watch) => { if (document.documentElement) { document.documentElement.style.zoom = 1.5; watch.disconnect(); } }).observe(document, { childList: true });",
        },
      );

      expect(added).toBeDefined();

      await reload();
    } else {
      await zoom();
    }

    await expect
      .poll(async () => {
        const { x, y } = await boxOf(mark);

        const element = await boxOf(target);

        return { x: x - element.x - element.width, y: y - element.y };
      })
      .toMatchObject({
        x: expect.closeTo(-11, 0),
        y: expect.closeTo(-11, 0),
      });

    await expect
      .poll(async () => (await boxOf(handle)).width)
      .toBeCloseTo(width, 1);

    const corner = await boxOf(handle);

    const seen = await shop.page.evaluate<number>("visualViewport.width");

    expect(corner.x + corner.width).toBeCloseTo(seen - 12, 0);

    await shop.page.evaluate("document.querySelector('dialog').showModal()");

    await expect
      .poll(async () => (await boxOf(handle)).width)
      .toBeCloseTo(width, 1);

    const button = "document.querySelector('dialog button')";

    await comment(button, "Beside it");

    const panel = await boxOf(editor);

    const element = await boxOf(button);

    expect(panel.x).toBeCloseTo(element.x + element.width + 8, 0);
  },
);

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { afterEach, beforeEach, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";
import { abs } from "@auaust/toolkit/math";
import { keys } from "@auaust/toolkit/object";

import {
  bar,
  draft,
  editor,
  isPicking,
  longLimit,
  outcome,
  shopPage,
  shopStyles,
} from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { createGestures } from "#tests/helpers/createGestures.ts";
import { useShop } from "#tests/helpers/useShop.ts";

type Page = Awaited<ReturnType<typeof shop.openPage>>;

const shop = useShop();

const heading = "document.querySelector('h1')";

const item = "document.querySelector('li')";

const word = "document.querySelector('li span')";

const isBarOpen = `${bar} !== null`;

const sendText = `[...${bar}?.querySelectorAll("button") ?? []].find((button) => button.textContent.startsWith("Send"))`;

/**
 * Has each save of a page wait until `window.answer` is called with whether
 * the server takes it.
 */
const holdSaves = `(() => {
  const ask = window.fetch;
  const answered = new Promise((resolve) => { window.answer = resolve; });
  window.fetch = async (...asked) => {
    if (asked[1]?.method === "POST") {
      window.isSaving = true;
      if (!await answered) throw new TypeError("refused");
    }
    return ask(...asked);
  };
})()`;

let first: Page;

let second: Page;

function gesturesOn(page: Page) {
  return createGestures(
    () => page,
    () => shop.project.folder,
  );
}

function expectOn(page: Page, expression: string) {
  return expect.poll(() => page.evaluate(expression));
}

async function call(page: Page): Promise<void> {
  await page.press("Space", { alt: true });

  await expectOn(page, isBarOpen).toBe(true);
}

async function write(page: Page, element: string, text: string): Promise<void> {
  await expectOn(page, isPicking).toBe(true);

  await page.click(element);

  await page.click(buttonNamed("Comment"));

  await page.call("Input.insertText", { text });
}

async function pressSend(page: Page): Promise<void> {
  await expectOn(page, `${sendText}?.disabled`).toBe(false);

  await page.click(sendText);
}

/**
 * Has a page stop at the next script it would run, answering nothing.
 */
async function stop(page: Page): Promise<void> {
  await page.call("Debugger.enable");

  await page.call("Debugger.pause");
}

async function goOn(page: Page): Promise<void> {
  await page.call("Debugger.disable");
}

async function readSent(): Promise<number> {
  const sent: { comments: object } = JSON.parse(
    await readFile(join(shop.project.folder, "sent.json"), "utf-8"),
  );

  return keys(sent.comments).length;
}

beforeEach(async () => {
  await shop.restart({
    page: shopPage.replace(
      "window.reached = [];",
      `document.title += location.search.at(1) ?? "";
      window.reached = [];`,
    ),
    files: { "shop.css": shopStyles },
  });

  first = shop.page;

  second = await shop.openPage();

  await gesturesOn(first).open(`${shop.project.address}?1`);

  await gesturesOn(second).open(`${shop.project.address}?2`);
}, longLimit);

afterEach(() => second.close());

test("Alt+Space opens the bar of its page at the pointer, closing the one left open", async () => {
  await call(first);

  await second.point(heading);

  await second.point(word);

  await call(second);

  await expectOn(first, isBarOpen).toBe(false);

  const pick = await second.centerOf(buttonNamed("Pick"));

  const pointed = await second.centerOf(word);

  expect(abs(pick.x - pointed.x)).toBeLessThan(40);

  expect(abs(pick.y - pointed.y)).toBeLessThan(40);

  await second.click(buttonNamed("Page"));

  await expectOn(second, `${editor} !== null`).toBe(true);

  expect(await first.evaluate(`${editor} !== null`)).toBe(false);
});

test("picking begins, ends and places its text in every page at once", async () => {
  await first.press("KeyC", { alt: true });

  await expectOn(second, isPicking).toBe(true);

  await second.press("Escape");

  await expectOn(first, isPicking).toBe(false);

  await call(first);

  await first.call("Input.insertText", { text: "Larger" });

  await first.click(buttonNamed("Pick"));

  await expectOn(second, isPicking).toBe(true);

  await second.click(heading);

  await expectOn(first, isPicking).toBe(false);

  await second.click(buttonNamed("Confident"));

  await expect
    .poll(async () => {
      return map(await shop.readComments(), ({ confident, element }) => {
        return [confident, element?.tag];
      });
    })
    .toEqual([["Larger", "h1"]]);

  await call(first);

  await expectOn(first, `${draft}.value`).toBe("");
});

test(
  "Send first saves what another page holds, an open comment and a slow save included",
  async () => {
    await second.evaluate(holdSaves);

    await gesturesOn(first).comment(heading, "Larger");

    await gesturesOn(second).comment(item, "Smaller");

    await call(first);

    await pressSend(first);

    await expectOn(second, "window.isSaving").toBe(true);

    await expectOn(second, `${editor} === null`).toBe(true);

    await expectOn(first, `${sendText}.textContent`).toMatch(/^Sending/u);

    await second.evaluate("window.answer(true)");

    await expectOn(first, outcome).toMatch(/^✓ Sent at .+, 2 comments saved$/u);

    expect(await readSent()).toBe(2);

    await expectOn(first, `${sendText}.disabled`).toBe(true);

    await call(second);

    await expectOn(second, `${sendText}.disabled`).toBe(true);
  },
  longLimit,
);

test("a page that cannot save keeps Send from sending, its author told which", async () => {
  await second.evaluate(holdSaves);

  await second.evaluate("window.answer(false)");

  await gesturesOn(second).comment(item, "Smaller");

  await call(first);

  await pressSend(first);

  await expectOn(first, outcome).toBe(
    "Not sent. “Shop2” could not save what it holds, kept in that page.",
  );

  await expect(readSent()).rejects.toThrow("ENOENT");
});

test("a comment saved shows in the other page, leaving the one written there as it is", async () => {
  await gesturesOn(first).comment(heading, "Larger");

  await call(second);

  await second.click(buttonNamed("Page"));

  await second.call("Input.insertText", { text: "Smaller" });

  await expectOn(first, `${editor}?.querySelector("textarea").value`).toBe(
    "Larger",
  );

  await expect.poll(async () => (await shop.readComments()).length).toBe(2);

  await first.call("Input.insertText", { text: " still" });

  expect(
    await first.evaluate(`${editor}.querySelector("textarea").value`),
  ).toBe("Larger still");

  await first.press("Escape");

  await expectOn(
    first,
    `document.querySelector("protomatic-layer").shadowRoot.querySelector(".handle").title`,
  ).toBe("Protomatic: 2 comments");
});

test(
  "a stopped page is told, left out of the next Send, and asked again once heard",
  async () => {
    await gesturesOn(first).comment(heading, "Larger");

    await stop(second);

    await call(first);

    await pressSend(first);

    await expect
      .poll(() => first.evaluate(outcome), { timeout: 6000 })
      .toBe(
        "Not sent. “Shop2” did not answer: press Send again to send without it.",
      );

    await expect(readSent()).rejects.toThrow("ENOENT");

    await first.click(sendText);

    await expectOn(first, outcome).toMatch(/^✓ Sent/u);

    await goOn(second);

    await second.evaluate(holdSaves);

    await gesturesOn(second).comment(item, "Smaller");

    await call(first);

    await pressSend(first);

    await expectOn(second, "window.isSaving").toBe(true);

    await stop(second);

    await expect
      .poll(() => first.evaluate(outcome), { timeout: 6000 })
      .toMatch(/did not answer/u);

    await goOn(second);
  },
  2 * longLimit,
);

test(
  "reloading or closing a page leaves the bar of the other working",
  async () => {
    await gesturesOn(second).reload();

    await gesturesOn(first).comment(heading, "Larger");

    await gesturesOn(first).send();

    await gesturesOn(first).reload();

    await gesturesOn(first).pick();

    await expectOn(second, isPicking).toBe(true);

    await write(second, item, "Smaller");

    await second.press("Escape");

    await expect.poll(async () => (await shop.readComments()).length).toBe(2);

    await second.call("Page.close");

    await expectOn(first, isPicking).toBe(false);

    await gesturesOn(first).send();

    expect(await readSent()).toBe(2);
  },
  longLimit,
);

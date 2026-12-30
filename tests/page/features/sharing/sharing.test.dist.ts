import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { afterEach, beforeEach, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { keys } from "@auaust/toolkit/object";

import {
  bar,
  handle,
  isPicking,
  layer,
  longLimit,
  outcome,
  panel,
  shopPage,
  shopStyles,
} from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { createGestures } from "#tests/helpers/createGestures.ts";
import { useShop } from "#tests/helpers/useShop.ts";

type Page = Awaited<ReturnType<typeof shop.openPage>>;

const shop = useShop();

const isHandleShown = `${handle} !== null && getComputedStyle(${handle}).visibility === "visible"`;

const acted = `${bar}?.querySelector("button")?.firstChild.data`;

const heading = "document.querySelector('h1')";

let first: Page;

let second: Page;

let shared: Page;

let extra: Page[] = [];

function gesturesOn(page: Page) {
  return createGestures(
    () => page,
    () => shop.project.folder,
  );
}

async function openShared(): Promise<Page> {
  const page = await shop.openPage();

  extra.push(page);

  await page.call("Page.navigate", {
    url: `${shop.project.address}@protomatic/bar`,
  });

  await expect.poll(() => page.evaluate(`${bar} !== null`)).toBe(true);

  return page;
}

function expectOwnBars(areShown: boolean): Promise<void> {
  return expect
    .poll(() => {
      return awaitAll(
        map([first, second], (page) => page.evaluate(isHandleShown)),
      );
    })
    .toEqual([areShown, areShown]);
}

function expectActed(name: string): Promise<void> {
  return expect.poll(() => shared.evaluate(acted)).toBe(name);
}

async function press(name: string): Promise<void> {
  await expect
    .poll(() => shared.evaluate(`${buttonNamed(name)}?.disabled`))
    .toBe(false);

  await shared.click(buttonNamed(name));
}

/**
 * Presses what an entry of the row holds.
 */
async function choose(under: string, name: string): Promise<void> {
  await shared.point(buttonNamed(under));

  await expect
    .poll(() => shared.evaluate(`${buttonNamed(name)} !== undefined`))
    .toBe(true);

  await shared.click(buttonNamed(name));
}

async function write(page: Page, element: string, text: string): Promise<void> {
  await expect.poll(() => page.evaluate(isPicking)).toBe(true);

  await page.click(element);

  await page.click(buttonNamed("Comment"));

  await page.call("Input.insertText", { text });
}

beforeEach(async () => {
  await shop.restart({
    page: shopPage.replace(
      "window.reached = [];",
      `document.title += location.search.at(1) ?? "";
      window.protomatic = {
        variants: [{ name: "A", principle: "One" }, { name: "B", principle: "Two" }],
        applyVariant: ({ name }) => { document.body.dataset.shown = name; },
      };
      window.reached = [];`,
    ),
    files: { "shop.css": shopStyles },
  });

  first = shop.page;

  second = await shop.openPage();

  extra = [second];

  await gesturesOn(first).open(`${shop.project.address}?1`);

  await gesturesOn(second).open(`${shop.project.address}?2`);
}, longLimit);

afterEach(async () => {
  for (const page of extra) {
    await page.close();
  }
});

test(
  "one Send of the shared bar carries what is picked and written in each page",
  async () => {
    await expectOwnBars(true);

    shared = await openShared();

    await expectOwnBars(false);

    await expectActed("Shop2, A");

    await press("Pick");

    await write(first, heading, "Larger");

    await expect.poll(() => second.evaluate(isPicking)).toBe(false);

    await expectActed("Shop1, A");

    await second.evaluate(`(() => {
      const ask = window.fetch;
      const answered = new Promise((resolve) => { window.answer = resolve; });
      window.fetch = async (...asked) => {
        if (asked[1]?.method === "POST") await answered;
        return ask(...asked);
      };
    })()`);

    await press("Pick");

    await write(second, "document.querySelector('li')", "Smaller");

    await choose("Shop2, A", "Shop1, A");

    await press("Send 1");

    await second.evaluate("window.answer()");

    await expect.poll(() => shared.evaluate(outcome)).toMatch(/^✓ Sent/u);

    const comments = await shop.readComments();

    expect(
      map(comments, ({ confident, element }) => {
        return [confident, element?.tag];
      }),
    ).toEqual([
      ["Larger", "h1"],
      ["Smaller", "li"],
    ]);

    const sent: { comments: object } = JSON.parse(
      await readFile(join(shop.project.folder, "sent.json"), "utf-8"),
    );

    expect(keys(sent.comments)).toHaveLength(2);

    await expect
      .poll(() => shared.evaluate(`${buttonNamed("Send")}?.disabled`))
      .toBe(true);
  },
  longLimit,
);

test(
  "the shared bar acts on the page it names, the last used or the one chosen",
  async () => {
    shared = await openShared();

    await expectActed("Shop2, A");

    await choose("Shop2, A", "Shop1, A");

    await expectActed("Shop1, A");

    await choose("Variant: A", "B: Two");

    await expectActed("Shop1, B");

    await choose("Variant: B", "Keep B");

    await press("Page");

    await expect.poll(() => first.evaluate(panel)).toMatch(/page/iu);

    expect(
      await second.evaluate(`[document.body.dataset.shown, ${panel} ?? null]`),
    ).toEqual(["A", null]);

    await second.click(heading);

    await expectActed("Shop2, A");

    await choose("Variant: A", "Drop A");

    await expect
      .poll(async () => {
        return map(await shop.readComments(), ({ verdict, variant }) => {
          return [verdict?.choice ?? null, variant];
        });
      })
      .toEqual(
        expect.arrayContaining([
          ["keep", "B"],
          ["drop", "A"],
        ]),
      );
  },
  longLimit,
);

test(
  "reloading or closing a page or the shared bar leaves one working bar",
  async () => {
    shared = await openShared();

    await expectOwnBars(false);

    await gesturesOn(second).reload();

    await expectOwnBars(false);

    await expectActed("Shop2, A");

    await gesturesOn(shared).reload();

    await expectOwnBars(false);

    await expectActed("Shop2, A");

    await second.call("Page.close");

    await expectActed("Shop1, A");

    await press("Pick");

    await write(first, heading, "Larger");

    await shared.call("Page.close");

    await expect.poll(() => first.evaluate(isHandleShown)).toBe(true);

    await first.press("Escape");

    await gesturesOn(first).send();

    expect(await first.evaluate(`${layer}.isConnected`)).toBe(true);
  },
  longLimit,
);

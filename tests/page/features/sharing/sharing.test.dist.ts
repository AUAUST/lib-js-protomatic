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
  layer,
  longLimit,
  outcome,
  shopPage,
  shopStyles,
} from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { createGestures } from "#tests/helpers/createGestures.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { logged } from "#tests/helpers/logged.ts";
import { said } from "#tests/helpers/said.ts";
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

/**
 * Has the server fail each save and removal of a page while `window.isFailing`.
 */
const failSaves = `(() => {
  const ask = window.fetch;
  window.isFailing = true;
  window.fetch = (...asked) => {
    return window.isFailing && (asked[1]?.method ?? "GET") !== "GET"
      ? Promise.reject(new TypeError("refused"))
      : ask(...asked);
  };
})()`;

/**
 * Has a page find its server again, as its author comes back to it.
 */
const recover = 'window.isFailing = false; window.dispatchEvent(new Event("focus"))';

const mark = `${layer}.shadowRoot.querySelector(".mark")`;

const written = `${fieldNamed("Confident")}?.value`;

const stored = 'Object.keys(localStorage).filter((key) => key.startsWith("protomatic:http")).map((key) => localStorage.getItem(key)).join()';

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

function expectSaved() {
  return expect.poll(async () => {
    return map(await shop.readComments(), ({ entries }) => {
      return entries[0]?.text;
    });
  });
}

/**
 * Leaves a comment open in the first page, saved and showing in the second.
 */
async function share(text: string): Promise<void> {
  await gesturesOn(first).comment(heading, text);

  await expectOn(second, `${mark} !== null`).toBe(true);

  await expectOn(first, stored).toBe("");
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
      return map(await shop.readComments(), ({ entries, element }) => {
        return [entries[0]?.text, element?.tag];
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

  await expectOn(first, written).toBe("Larger");

  await expect.poll(async () => (await shop.readComments()).length).toBe(2);

  await first.call("Input.insertText", { text: " still" });

  expect(await first.evaluate(written)).toBe("Larger still");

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

test("a comment opened in another page closes in the first, its last words going on there", async () => {
  await share("Larger");

  await first.call("Input.insertText", { text: " still" });

  await second.click(mark);

  await expectOn(first, `${editor} === null`).toBe(true);

  await second.click(`${editor}.querySelector(".line button")`);

  expect(await second.evaluate(written)).toBe("Larger still");

  await second.call("Input.insertText", { text: " and bold" });

  await expectSaved().toEqual(["Larger still and bold"]);
});

test("words of both pages are saved once the server answers again, the older ones sent last", async () => {
  await share("Larger");

  await first.evaluate(failSaves);

  await second.evaluate(failSaves);

  await first.call("Input.insertText", { text: " still" });

  await second.click(mark);

  await expectOn(first, `${editor} === null`).toBe(true);

  await second.click(`${editor}.querySelector(".line button")`);

  await second.call("Input.insertText", { text: " and bold" });

  await second.evaluate(recover);

  await expectSaved().toEqual(["Larger still and bold"]);

  await first.evaluate(recover);

  await call(first);

  await expectOn(first, `${bar}.textContent`).not.toContain("not saved");

  await first.press("Escape");

  await expectSaved().toEqual(["Larger still and bold"]);

  await first.click(mark);

  await expectOn(first, logged).toEqual(["Confident: Larger still and bold"]);
});

test(
  "an older copy left in the browser neither replaces newer words nor brings back a deleted comment",
  async () => {
    await share("Larger");

    const [{ id, visit, ...comment }] = await shop.readComments();

    const key = `protomatic:${new URL("@protomatic/", shop.project.address).href}:${id}`;

    const older = {
      comment: {
        ...comment,
        id,
        visit,
        entries: [said("Confident", "Older")],
        changed: comment.written,
      },
      visit: {
        id: visit,
        session: "session",
      },
      session: {
        id: "session",
      },
    };

    async function loadOlder(): Promise<void> {
      await second.evaluate(
        `localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(JSON.stringify(older))})`,
      );

      await gesturesOn(second).reload();

      await expectOn(second, stored).toBe("");
    }

    await loadOlder();

    await expectSaved().toEqual(["Larger"]);

    await first.click(buttonNamed("Delete"));

    await first.click(buttonNamed("Delete for good"));

    await expectSaved().toEqual([]);

    await expectOn(first, stored).toBe("");

    await loadOlder();

    await expectSaved().toEqual([]);
  },
  longLimit,
);

test("a save ending late leaves the newer words another page could not save", async () => {
  await share("Larger");

  await first.evaluate(holdSaves);

  await second.evaluate(failSaves);

  await first.call("Input.insertText", { text: " still" });

  await expectOn(first, "window.isSaving").toBe(true);

  await second.click(mark);

  await second.click(`${editor}.querySelector(".line button")`);

  await second.call("Input.insertText", { text: " and bold" });

  await first.evaluate("window.answer(true)");

  await expectSaved().toEqual(["Larger still"]);

  await call(first);

  await expectOn(first, `${bar}.textContent`).not.toContain("not saved");

  expect(await first.evaluate(stored)).toContain("Larger still and bold");

  await gesturesOn(first).reload();

  await expectSaved().toEqual(["Larger still and bold"]);
});

test("a comment open in a page that stopped opens in another at once, with its unsaved words, and catches up there", async () => {
  await share("Larger");

  await first.evaluate(failSaves);

  await first.call("Input.insertText", { text: " still" });

  await stop(first);

  await second.click(mark);

  expect(await second.evaluate(logged)).toEqual(["Confident: Larger still"]);

  await second.click(`${editor}.querySelector(".line button")`);

  await goOn(first);

  await second.call("Input.insertText", { text: " and bold" });

  await expectOn(first, `${written} ?? "closed"`).toMatch(/closed|and bold$/u);

  await first.evaluate(recover);

  await expectSaved().toEqual(["Larger still and bold"]);
});

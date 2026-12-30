import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test, vi } from "vitest";

import { sleep } from "@auaust/toolkit";

import { layer, status } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { runIn } from "#tests/helpers/runIn.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { pick, comment, reload, open, send, readComments, printOpen } = shop;

test("a picked element opens its menu under the pointer, reactions adding up and one path adding one", async () => {
  await open(shop.project.address);

  await pick();

  await shop.page.click("document.querySelector('h1')");

  expect(
    await shop.page.evaluate(`(() => {
      const [heading, button] = [document.querySelector("h1"), ${buttonNamed("Comment")}].map((element) => element.getBoundingClientRect());
      return Math.hypot(heading.x + heading.width / 2 - button.x - button.width / 2, heading.y + heading.height / 2 - button.y - button.height / 2) < 2;
    })()`),
  ).toBe(true);

  for (const choice of ["Bad", "Spacing", "Too close", "Uneven", "Good"]) {
    await shop.page.click(buttonNamed(choice));
  }

  expect(await shop.page.evaluate(`${buttonNamed("Good")}.ariaChecked`)).toBe(
    "true",
  );

  await shop.page.press("Escape");

  await shop.page.press("Escape");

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

  await shop.page.evaluate(`${buttonNamed("Remove Good")}.scrollIntoView()`);

  await shop.page.click(buttonNamed("Remove Good"));

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { confident: "Give it air", reactions: [{}, {}] },
    ]);
  });
});

test("a reaction takes a text of its own, and one field opens alone, by keys too", async () => {
  await open(shop.project.address);

  await pick();

  await shop.page.click("document.querySelector('h1')");

  await shop.page.point(buttonNamed("Bad"));

  await shop.page.point(buttonNamed("Size"));

  await shop.page.click(buttonNamed("Too big, with a text"));

  expect(
    await shop.page.evaluate(`${fieldNamed("Confident")}.checkVisibility()`),
  ).toBe(false);

  await shop.page.call("Input.insertText", { text: "Twice the rest" });

  await shop.page.press("Escape");

  await shop.page.press("KeyC", { alt: true });

  await shop.page.point("document.querySelector('h1')");

  await shop.page.press("Enter");

  await shop.page.press("ArrowDown");

  await shop.page.press("ArrowDown");

  await shop.page.press("Enter", { text: "\r" });

  await shop.page.call("Input.insertText", { text: "Or all smaller" });

  expect(
    await shop.page.evaluate(
      `${fieldNamed("Bad · Size · Too big")}.checkVisibility()`,
    ),
  ).toBe(false);

  await shop.page.press("Escape");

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
  await open(shop.project.address);

  await pick();

  await shop.page.click("document.querySelector('h1')");

  await shop.page.click(buttonNamed("Bad"));

  await shop.page.click(buttonNamed("Spacing"));

  await shop.page.click(
    `[...${layer}.shadowRoot.querySelectorAll('.menu')].at(-1).querySelector('.item:last-child button')`,
  );

  await shop.page.call("Input.insertText", { text: "  Off   the grid " });

  await shop.page.point("document.querySelector('h1')");

  await sleep(600);

  await shop.page.press("Enter");

  expect(
    await shop.page.evaluate(`${buttonNamed("Off the grid")}.ariaChecked`),
  ).toBe("true");

  await shop.page.point(buttonNamed("Comment"));

  await shop.page.click(buttonNamed("Other…"));

  await shop.page.press("Escape");

  await shop.page.click(buttonNamed("Other…"));

  await shop.page.call("Input.insertText", { text: "Question" });

  await shop.page.press("Enter");

  expect(
    await shop.page.evaluate(`${fieldNamed("Confident")}.checkVisibility()`),
  ).toBe(false);

  await shop.page.call("Input.insertText", { text: "Is it a title?" });

  await shop.page.press("Escape");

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

  await shop.page.click("document.querySelector('h1')");

  await shop.page.point(buttonNamed("Comment"));

  await shop.page.click(buttonNamed("Confident"));

  await shop.page.call("Input.insertText", { text: "Yes" });

  await shop.page.press("Escape");

  await send();

  const {
    stdout,
  } = await runIn(shop.project.root)("remarks", shop.project.folder);

  expect(stdout).toContain("- Comment · Question *: 1\n");

  expect(stdout).toContain("- Bad · Spacing · Off the grid *: 1\n");

  expect(stdout).toContain("- Comment · Confident: 1\n");

  expect(stdout).toMatch(/never used: Comment · Unsure, .*Bad · Idea/u);

  expect(stdout).not.toMatch(/never used: .*Bad · Spacing,/u);

  const counts = join(shop.project.folder, "tool/tags.json");

  expect(JSON.parse(await readFile(counts, "utf-8"))).toEqual({
    comments: { [saved.id]: expect.any(Array) },
  });

  await rm(join(shop.project.folder, "comments.json"));

  await shop.page.evaluate("localStorage.clear()");

  await reload();

  await pick();

  await shop.page.click("document.querySelector('h1')");

  await shop.page.point(buttonNamed("Comment"));

  expect(await shop.page.evaluate(`${buttonNamed("Question")}?.role`)).toBe(
    "menuitem",
  );

  expect(await shop.page.evaluate(`${buttonNamed("Unsure")}?.role`)).toBe(
    "menuitem",
  );
});

test("a menu left without a choice leaves no comment", async () => {
  await open(shop.project.address);

  await pick();

  await shop.page.click("document.querySelector('h1')");

  await shop.page.press("Space", { key: " ", alt: true });

  expect(
    await shop.page.evaluate(
      `${layer}.shadowRoot.querySelectorAll('.menu.row').length`,
    ),
  ).toBe(1);

  await shop.page.press("Escape");

  expect(await shop.page.evaluate(status)).toBe("0 comments");

  await comment("document.querySelector('h1')", "Now");

  await expect.poll(() => shop.page.evaluate(status)).toBe("1 comment");
});

test("a comment saved before reactions existed takes one", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Old");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([{ draft: false }]);
  });

  const path = join(shop.project.folder, "comments.json");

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
    expect(await shop.page.evaluate(status)).toBe("1 comment");
  });

  await pick();

  await shop.page.click("document.querySelector('h1')");

  await shop.page.click(buttonNamed("Good"));

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { confident: "Old", reactions: [{ verdict: "good" }] },
    ]);
  });
});

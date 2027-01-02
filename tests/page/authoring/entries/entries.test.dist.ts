import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test, vi } from "vitest";

import { editor, foot, layer } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { holdPhone } from "#tests/helpers/holdPhone.ts";
import { logged } from "#tests/helpers/logged.ts";
import { meaningNamed } from "#tests/helpers/meaningNamed.ts";
import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { open, pick, comment, send, answer, readComments, reload } = shop;

test("entries and replies already said are kept, with their dates, as another is added", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Old");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([{ draft: false }]);
  });

  const changed = "2026-12-01T10:00:00.000Z";

  const kept = [
    { ...said("Unsure", "Bluer"), changed },
    { ...said("Unsure", "Rounder"), changed },
    { ...said("Bad · Spacing · Too close · Top"), changed },
  ];

  const replies = [
    { ...said("Unsure", "Or not"), changed },
    { ...said("Good"), changed },
  ];

  const path = join(shop.project.folder, "comments.json");

  const file = JSON.parse(await readFile(path, "utf-8"));

  const [saved] = file.comments;

  await writeFile(
    path,
    JSON.stringify({
      ...file,
      comments: [
        {
          ...saved,
          entries: [...kept, ...saved.entries],
          replies,
        },
      ],
    }),
  );

  await reload();

  await comment("document.querySelector('h1')", "Newer");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        draft: false,
        entries: [
          ...kept,
          said("Confident", "Old"),
          said("Confident", "Newer"),
        ],
        replies,
      },
    ]);
  });
});

test("a meaning is chosen a level at a time, by keys too, and an entry changed from the log keeps its place", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Too near");

  for (const name of ["Bad", "Spacing", "Too close", "Top"]) {
    await shop.page.click(meaningNamed(name));
  }

  await shop.page.press("Escape");

  await comment("document.querySelector('h1')", "Bolder");

  await shop.page.press("Escape");

  await comment("document.querySelector('h1')", "");

  await shop.page.evaluate(
    `${buttonNamed("Change Bad › Spacing › Too close › Top Too near")}.focus()`,
  );

  await shop.page.press("Enter", { text: "\r" });

  expect(await shop.page.evaluate(`${fieldNamed("Top")}.value`)).toBe(
    "Too near",
  );

  expect(await shop.page.evaluate(logged)).toEqual(["Confident: Bolder"]);

  await shop.page.click(buttonNamed("‹ Bad › Spacing › Too close"));

  await shop.page.evaluate(`${meaningNamed("Too close")}.control.focus()`);

  await shop.page.press("ArrowRight");

  expect(
    await shop.page.evaluate(`${meaningNamed("Too far")}.control.checked`),
  ).toBe(true);

  expect(
    await shop.page.evaluate(`Boolean(${buttonNamed("‹ Bad › Spacing")})`),
  ).toBe(true);

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        entries: [
          said("Bad · Spacing · Too far", "Too near"),
          said("Confident", "Bolder"),
        ],
        replies: [],
      },
    ]);
  });
});

test("the menus of an element go as deep as names exist", async () => {
  await open(shop.project.address);

  await pick();

  await shop.page.click("document.querySelector('h1')");

  for (const name of ["Bad", "Spacing", "Too close", "Top"]) {
    await shop.page.click(buttonNamed(name));
  }

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { entries: [said("Bad · Spacing · Too close · Top")] },
    ]);
  });
});

test("once answered, a text replies unless it is for later or for the code", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  const [{ id }] = await readComments();

  await answer([id], "awaiting", "By how much?");

  await expect
    .poll(() => {
      return shop.page.evaluate(
        `${layer}.shadowRoot.querySelector('.mark').ariaLabel`,
      );
    })
    .toContain("By how much?");

  for (const [name, text] of [
    ["Later", "Try a serif"],
    ["Code", "Read it from the shop"],
    ["Unsure", "Twice"],
  ] as const) {
    await shop.page.click(`${layer}.shadowRoot.querySelector('.mark')`);

    await shop.page.call("Input.insertText", { text });

    await shop.page.click(meaningNamed(name));

    await shop.page.press("Escape");
  }

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        entries: [
          said("Confident", "Larger"),
          said("Later", "Try a serif"),
          said("Code", "Read it from the shop"),
        ],
        replies: [said("Unsure", "Twice")],
      },
    ]);
  });
});

test("a meaning chosen before the server tells of an answer, or of the words saved, is kept", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  const [{ id }] = await readComments();

  await shop.page.evaluate(`(() => {
    const ask = window.fetch;
    const held = new Promise((done) => { window.release = done; });
    let isHolding = false;
    window.fetch = async (url, options) => {
      isHolding ||= options.method === "POST";
      const answered = await ask(url, options);
      if (isHolding) { window.isHeld = true; await held; }
      return answered;
    };
  })()`);

  await shop.page.click(`${layer}.shadowRoot.querySelector('.mark')`);

  await shop.page.call("Input.insertText", { text: "Try a serif" });

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { entries: [{}, said("Confident", "Try a serif")] },
    ]);
  });

  await answer([id], "awaiting", "By how much?");

  await shop.page.click(meaningNamed("Later"));

  expect(await shop.page.evaluate("window.isHeld")).toBe(true);

  await shop.page.evaluate("window.release()");

  await expect
    .poll(() => shop.page.evaluate(`${editor}.innerText`))
    .toContain("By how much?");

  expect(
    await shop.page.evaluate(`${meaningNamed("Later")}.control.checked`),
  ).toBe(true);

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        draft: false,
        entries: [said("Confident", "Larger"), said("Later", "Try a serif")],
        replies: [],
      },
    ]);
  });
});

test("on a phone, the last answer stays readable over the reply as the keyboard opens, the meanings folding for it", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await shop.page.press("Escape");

  await comment("document.querySelector('h1')", "And with more air above it");

  await send();

  const [{ id }] = await readComments();

  await answer(
    [id],
    "done",
    "One step up in the scale, and the same space over it as over the list, which the price and the link take too; the button keeps its own, as it stands in a row",
  );

  const setKeyboard = await holdPhone(shop.page, { width: 393, height: 695 });

  const isAnswerRead = `(() => {
    const line = [...${editor}.querySelectorAll('.line')].at(-1).getBoundingClientRect();
    const log = ${editor}.querySelector('.log').getBoundingClientRect();
    return line.top >= log.top - 1 && line.bottom <= log.bottom + 1 && log.bottom <= ${fieldNamed("Reply")}.getBoundingClientRect().top;
  })()`;

  await shop.page.tap(`${layer}.shadowRoot.querySelector('.mark')`);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(isAnswerRead)).toBe(true);
  });

  await shop.page.tap(fieldNamed("Reply"));

  await setKeyboard(380);

  const isOffered = `${meaningNamed("Unsure")}.checkVisibility()`;

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(isOffered)).toBe(false);

    expect(await shop.page.evaluate(isAnswerRead)).toBe(true);
  });

  await shop.page.tap(buttonNamed("Means Confident, change"));

  await shop.page.tap(meaningNamed("Unsure"));

  expect(await shop.page.evaluate(isOffered)).toBe(true);

  await shop.page.call("Input.insertText", { text: "Maybe" });

  await vi.waitFor(async () => {
    expect(
      await shop.page.evaluate(
        `${buttonNamed("Means Unsure, change")}.checkVisibility()`,
      ),
    ).toBe(true);

    expect(await shop.page.evaluate(isAnswerRead)).toBe(true);
  });

  await setKeyboard(0);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(isOffered)).toBe(true);
  });
});

test("on a phone, one comment after another is written in the panel staying open", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await holdPhone(shop.page, { width: 393, height: 695 });

  const another = buttonNamed("Add another");

  const isBesideFoot = `(() => {
    const [next, end] = [${another}, ${foot}].map((button) => button.getBoundingClientRect());
    return Math.abs(next.top - end.top) < 1 && next.right <= end.left && end.right <= innerWidth && next.height < 50;
  })()`;

  expect(await shop.page.evaluate(isBesideFoot)).toBe(true);

  await shop.page.tap(another);

  const field = fieldNamed("Comment");

  await expect
    .poll(() => {
      return shop.page.evaluate(
        `[${field}.value, ${layer}.shadowRoot.activeElement === ${field}, ${another}.checkVisibility(), ${foot}.textContent]`,
      );
    })
    .toEqual(["", true, false, "Close"]);

  expect(await shop.page.evaluate(logged)).toEqual(["Confident: Larger"]);

  await shop.page.call("Input.insertText", { text: "Bolder" });

  await shop.page.tap(foot);

  await expect.poll(readComments).toMatchObject([
    {
      draft: false,
      entries: [said("Confident", "Larger"), said("Confident", "Bolder")],
    },
  ]);
});

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { repeat } from "@auaust/toolkit/string";

import { editor, layer, outcome } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { holdPhone } from "#tests/helpers/holdPhone.ts";
import { logged } from "#tests/helpers/logged.ts";
import { meaningNamed } from "#tests/helpers/meaningNamed.ts";
import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { openBar, comment, reload, open, readComments, answer, send } = shop;

const mark = `${layer}.shadowRoot.querySelector(".mark")`;

test("an unsent comment that cannot be read stays in the page, others being sent", async () => {
  await open(shop.project.address);

  const prefix = `protomatic:${new URL("@protomatic/", shop.project.address).href}:`;

  const visit = { id: "visit", session: "session" };

  const older = {
    comment: {
      id: "older",
      visit: "visit",
      confident: "Said long ago",
      unsure: "Maybe",
      remember: "One day",
      code: "In the data",
      kinds: [
        {
          name: "Question",
          text: "Is it a title?",
        },
      ],
      reactions: [
        {
          verdict: "bad",
          subject: "Spacing",
          point: "Too close",
          text: "To the price",
        },
        {
          verdict: "good",
          subject: null,
          point: null,
        },
      ],
      replies: [
        {
          text: "Not yet",
          changed: "2026-12-01T10:00:00.000Z",
        },
      ],
    },
    visit,
    session: {
      id: "session",
    },
  };

  await shop.page.evaluate(
    `localStorage.setItem(${JSON.stringify(`${prefix}broken`)}, "{ words"); localStorage.setItem(${JSON.stringify(`${prefix}older`)}, ${JSON.stringify(JSON.stringify(older))});`,
  );

  await reload();

  await expect
    .poll(() => {
      return shop.page.evaluate("JSON.stringify(Object.entries(localStorage))");
    })
    .toBe(JSON.stringify([[`${prefix}broken`, "{ words"]]));

  expect(await readComments()).toMatchObject([
    {
      id: "older",
      entries: [
        said("Confident", "Said long ago"),
        said("Unsure", "Maybe"),
        said("Later", "One day"),
        said("Code", "In the data"),
        said("Question", "Is it a title?"),
        said("Bad · Spacing · Too close", "To the price"),
        said("Good"),
      ],
      replies: [said("Confident", "Not yet")],
    },
  ]);
});

test("a comment an earlier version left open keeps each of its words", async () => {
  await open(shop.project.address);

  const left = {
    submission: {
      comment: {
        id: "left",
        visit: "visit",
        page: "/",
        element: null,
        confident: "Surely",
        unsure: "Maybe",
        remember: "One day",
        code: "In the data",
        kinds: [
          {
            name: "Question",
            text: "Is it a title?",
          },
        ],
        replies: [
          {
            text: "Not yet",
            changed: "2026-12-01T10:00:00.000Z",
          },
        ],
        reactions: [
          {
            verdict: "bad",
            subject: "Spacing",
            point: "Too close",
            text: "To the price",
          },
        ],
        draft: true,
        written: "2026-12-01T10:00:00.000Z",
        changed: "2026-12-01T10:00:00.000Z",
      },
      visit: {
        id: "visit",
        session: "session",
      },
      session: {
        id: "session",
      },
    },
    isWritten: true,
    panel: null,
  };

  await shop.page.evaluate(
    `sessionStorage.setItem("protomatic:open", ${JSON.stringify(JSON.stringify(left))})`,
  );

  await reload();

  await expect
    .poll(() => shop.page.evaluate(logged))
    .toEqual([
      "Confident: Surely",
      "Unsure: Maybe",
      "Later: One day",
      "Code: In the data",
      "Question: Is it a title?",
      "Bad › Spacing › Too close: To the price",
      expect.stringMatching(/^You, .+: Not yet$/u),
    ]);
});

test("a comment the server refuses holds back no other, however long", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(`(() => {
    const ask = window.fetch;
    window.fetch = async (url, options) => {
      const text = await new Response(options?.body).text();
      return text.includes("Refused") ? new Response(null, { status: 400 }) : ask(url, options);
    };
  })()`);

  await comment("document.querySelector('h1')", "Refused");

  await shop.page.press("Escape");

  await comment("document.querySelector('a')", "Taken");

  await expect
    .poll(() => {
      return shop.page.evaluate(
        `${editor}.querySelector('footer').textContent`,
      );
    })
    .toContain("Saved");

  expect(await readComments()).toMatchObject([
    { entries: [said("Confident", "Taken")] },
  ]);

  const [{ id }] = await readComments();

  await answer([id], "taken", "On it");

  await expect
    .poll(() => shop.page.evaluate(`${editor}.textContent`))
    .toContain("On it");

  await shop.page.click(meaningNamed("Unsure"));

  await shop.page.call("Input.insertText", { text: repeat("long ", 14_000) });

  await expect
    .poll(async () => {
      return (await readComments())[0].replies[0]?.text.length;
    })
    .toBe(70_000);
});

test("a comment is saved though the browser has no room to keep it", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(`(() => {
    for (let size = 2 ** 22, key = 0; size >= 1; key += 1) {
      try {
        localStorage.setItem("full" + key, "x".repeat(size));
      } catch {
        size = Math.floor(size / 2);
      }
    }
  })()`);

  await comment("document.querySelector('h1')", "Kept");

  await expect
    .poll(readComments)
    .toMatchObject([{ entries: [said("Confident", "Kept")] }]);
});

test("a Send right after a comment waits for what the project adds to it", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(
    "window.protomatic = { comment: () => new Promise((done) => { window.tellFacts = () => done({ step: 1 }); }) }",
  );

  await comment("document.querySelector('h1')", "Quick");

  await openBar();

  await shop.page.click(buttonNamed("Send 1"));

  await expect.poll(readComments).toMatchObject([{ draft: false }]);

  await expect(
    readFile(join(shop.project.folder, "sent.json")),
  ).rejects.toThrow("ENOENT");

  await shop.page.evaluate("window.tellFacts()");

  await expect.poll(() => shop.page.evaluate(outcome)).toContain("Sent at");

  expect(await readComments()).toMatchObject([
    {
      facts: { step: 1 },
    },
  ]);
});

test("a server not reached, silent or refusing is told apart, with what keeps the words", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(`(() => {
    const ask = window.fetch;
    window.fetch = (...asked) => window.failing ? Promise.reject(window.failing) : ask(...asked);
    window.failing = new TypeError("Load failed");
  })()`);

  await comment("document.querySelector('h1')", "Kept");

  const saving = `${editor}.querySelector('footer').textContent`;

  await expect
    .poll(() => shop.page.evaluate(saving))
    .toContain(
      "Not saved: the server was not reached. Kept in this browser until saved.",
    );

  await openBar();

  await shop.page.click(buttonNamed("Send 1"));

  await expect
    .poll(() => shop.page.evaluate(outcome))
    .toBe(
      "Not saved, not sent: the server was not reached. Kept in this browser until saved.",
    );

  await shop.page.evaluate(
    "localStorage.clear(), window.failing = new DOMException('late', 'TimeoutError')",
  );

  await shop.page.click(buttonNamed("Send again 1"));

  await expect
    .poll(() => shop.page.evaluate(outcome))
    .toBe(
      "Not saved, not sent: the server did not answer. Kept in this page alone: leave it open until saved.",
    );

  await shop.page.evaluate("window.failing = null");

  await shop.page.click(buttonNamed("Send again 1"));

  await expect.poll(() => shop.page.evaluate(outcome)).toContain("Sent at");
});

test.each([320, 393])(
  "on a phone %i px wide, why a text is not saved reads in full above the buttons, which share a line",
  async (width) => {
    await open(shop.project.address);

    await comment("document.querySelector('h1')", "Larger");

    await send();

    const [{ id }] = await readComments();

    await answer([id], "awaiting", "Which size?");

    await expect
      .poll(() => shop.page.evaluate(`${mark}.ariaLabel`))
      .toContain("Which size?");

    await shop.page.evaluate(
      "window.fetch = async () => { throw new TypeError('refused'); }",
    );

    async function isFootRead(name: string): Promise<void> {
      await expect
        .poll(() => {
          return shop.page.evaluate(`(() => {
            const foot = ${editor}.querySelector('.saving');
            const status = foot.querySelector('p');
            const [another, submit] = [...foot.querySelectorAll('button')].map((button) => button.getBoundingClientRect());
            return {
              status: status.textContent,
              isWide: status.clientWidth === foot.clientWidth,
              isAbove: status.getBoundingClientRect().bottom <= submit.top,
              isOneLine: another.top === submit.top && another.right <= submit.left,
              submit: foot.lastElementChild.textContent,
            };
          })()`);
        })
        .toEqual({
          status: "Not saved: the server was not reached. Kept in this browser until saved.",
          isWide: true,
          isAbove: true,
          isOneLine: true,
          submit: name,
        });
    }

    await comment("document.querySelector('p')", "28px");

    await holdPhone(shop.page, { width });

    await isFootRead("Save");

    await shop.page.press("Escape");

    await shop.page.tap(mark);

    await shop.page.tap(fieldNamed("Reply"));

    await shop.page.call("Input.insertText", { text: "28px" });

    await isFootRead("Reply");
  },
);

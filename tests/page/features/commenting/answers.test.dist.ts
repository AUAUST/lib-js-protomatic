import { rm } from "node:fs/promises";
import { join } from "node:path";
import type { ServerResponse } from "node:http";

import { expect, test, vi } from "vitest";

import { sleep } from "@auaust/toolkit";
import { endsWith } from "@auaust/toolkit/string";

import { editor, layer, shopPage, status } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const {
  pick,
  toggleList,
  comment,
  reload,
  open,
  send,
  readComments,
  answer,
  waitForSend,
  printOpen,
} = shop;

test("a comment done frees its element, and comes back as new only once amended", async () => {
  const title = "document.querySelector('h1')";

  await open(shop.project.address);

  await comment(title, "Larger");

  await send();

  const first = await waitForSend();

  const [{ id }] = await readComments();

  expect(first.stdout).toContain(`Id: ${id}\n`);

  expect(first.stdout).toContain(
    `pnpm protomatic answer ${shop.project.folder} <id>… --state done\n`,
  );

  await expect(answer([id, "nowhere"])).rejects.toMatchObject({
    stderr: expect.stringContaining("nowhere"),
  });

  await answer([id]);

  await reload();

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(status)).toBe("0 comments");
  });

  expect(
    await shop.page.evaluate(`${layer}.shadowRoot.querySelector('.mark')`),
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

  await rm(join(shop.project.folder, "reported.json"));

  expect((await waitForSend()).stdout).not.toContain("Larger");

  const listed = `[...${layer}.shadowRoot.querySelectorAll('.list h2')].find((title) => title.textContent.startsWith('Done')).nextElementSibling`;

  await toggleList();

  await shop.page.click(listed);

  expect(await shop.page.evaluate(`${fieldNamed("Confident")}.value`)).toBe(
    "Larger",
  );

  await shop.page.press("Escape");

  expect(await shop.page.evaluate(status)).toBe("1 comment");

  await toggleList();

  await shop.page.click(listed);

  await shop.page.call("Input.insertText", { text: "Still " });

  expect(await shop.page.evaluate(status)).toBe("2 comments");

  await send();

  const amended = (await waitForSend()).stdout;

  expect(amended).toContain("Still");

  expect(amended).not.toContain("Now bolder");
});

test("praise sent alone is answered in its page", async () => {
  await open(shop.project.address);

  await pick();

  await shop.page.click("document.querySelector('h1')");

  await shop.page.click(buttonNamed("Good"));

  await shop.page.press("Escape");

  await shop.page.press("Escape");

  await send();

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(status)).toBe("0 comments");
  });

  expect(
    await shop.page.evaluate(`${layer}.shadowRoot.querySelector('.mark')`),
  ).toBeNull();
});

test(
  "an answer shows in the page left alone, one given while its stream was cut too",
  { timeout: 30_000 },
  async () => {
    const title = "document.querySelector('h1')";

    const mark = `${layer}.shadowRoot.querySelector('.mark')`;

    const answered = `${layer}.shadowRoot.querySelector('.list button small')?.textContent`;

    const second = { timeout: 1000 };

    let stream: ServerResponse | null = null;

    let isCut = false;

    await shop.restart({
      page: shopPage,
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

    await open(shop.project.address);

    await comment(title, "Larger");

    await send();

    await waitForSend();

    const [{ id }] = await readComments();

    await toggleList();

    await answer([id], "taken", "On it");

    await expect
      .poll(() => shop.page.evaluate(`${mark}.ariaLabel`), second)
      .toMatch(/Taken, .+: On it$/u);

    expect(await shop.page.evaluate(answered)).toMatch(/^Taken, .+: On it$/u);

    expect((await printOpen()).stdout).toMatch(
      /State: taken since \S+: On it/u,
    );

    isCut = true;

    await vi.waitFor(() => {
      expect(stream).not.toBeNull();
    });

    (stream as ServerResponse | null)?.destroy();

    await answer([id], "awaiting", "Which size?");

    await sleep(1500);

    expect(await shop.page.evaluate(answered)).toContain("Taken");

    isCut = false;

    await expect
      .poll(() => shop.page.evaluate(answered), { timeout: 5000 })
      .toMatch(/^Awaiting you, .+: Which size\?$/u);

    expect(await shop.page.evaluate(status)).toBe(
      "1 comment, 1 question for you",
    );

    await comment(title, "Bolder too");

    await vi.waitFor(async () => {
      expect(await readComments()).toMatchObject([
        { confident: "Larger" },
        { confident: "Bolder too" },
      ]);
    });
  },
);

test("the panel of a comment tells its answer above the fields, while its author writes and after a reload", async () => {
  const told = `${editor}?.querySelector('.answer:not([hidden])')?.textContent`;

  const written = `${fieldNamed("Confident")}.value`;

  const second = { timeout: 1000 };

  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  await waitForSend();

  const [{ id }] = await readComments();

  await shop.page.click(`${layer}.shadowRoot.querySelector('.mark')`);

  expect(await shop.page.evaluate(`Boolean(${editor})`)).toBe(true);

  expect(await shop.page.evaluate(told)).toBeUndefined();

  await shop.page.call("Input.insertText", { text: "Much " });

  const amended = await shop.page.evaluate(written);

  await answer([id], "awaiting", "Which size?");

  await expect
    .poll(() => shop.page.evaluate(told), second)
    .toMatch(/^Awaiting you, .+: Which size\?$/u);

  expect(await shop.page.evaluate(written)).toBe(amended);

  expect(
    await shop.page.evaluate(
      `${editor}.querySelector('.answer').getBoundingClientRect().bottom <= ${fieldNamed("Confident")}.getBoundingClientRect().top`,
    ),
  ).toBe(true);

  await shop.page.call("Input.insertText", { text: "Twice " });

  await reload();

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(told)).toContain("Which size?");
  });

  expect(await shop.page.evaluate(written)).toContain("Twice");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    await shop.page.click(`${layer}.shadowRoot.querySelector('.mark')`);
  });

  expect(await shop.page.evaluate(told)).toMatch(
    /^Awaiting you, .+: Which size\?You, .+: changed the comment$/u,
  );

  await send();

  expect((await waitForSend()).stdout).toMatch(
    /Agent, awaiting its author since \S+: Which size\?\nAuthor, \S+: changed the comment\n/u,
  );
});

test("a comment amended while the agent acts on it stays open", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  await waitForSend();

  const [{ id }] = await readComments();

  await comment("document.querySelector('h1')", "Much ");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect((await readComments())[0].confident).toContain("Much");
  });

  await answer([id]);

  await reload();

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(status)).toBe("1 comment");
  });

  await send();

  expect((await waitForSend()).stdout).toContain("Much");
});

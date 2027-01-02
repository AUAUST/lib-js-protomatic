import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test, vi } from "vitest";

import { editor, layer, longLimit, outcome, status } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { logged } from "#tests/helpers/logged.ts";
import { meaningNamed } from "#tests/helpers/meaningNamed.ts";
import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const {
  openBar,
  pick,
  toggleList,
  comment,
  redraw,
  reload,
  open,
  send,
  readComments,
  checkEdit,
  answer,
  waitForSend,
} = shop;

test(
  "a comment on the whole page is reopened, never marked nor missing, and named in the list, report and check",
  { timeout: longLimit },
  async () => {
    await open(shop.project.address);

    const whole = "The whole page";

    await openBar();

    await shop.page.click(buttonNamed("Page"));

    await shop.page.call("Input.insertText", { text: "Approved" });

    await shop.page.press("Escape");

    await vi.waitFor(async () => {
      expect(await readComments()).toMatchObject([
        {
          entries: [said("Confident", "Approved")],
          element: null,
          source: null,
          page: "/",
        },
      ]);
    });

    await reload();

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(status)).toBe("1 comment");
    });

    expect(
      await shop.page.evaluate(
        `${layer}.shadowRoot.querySelectorAll('.mark').length`,
      ),
    ).toBe(0);

    await shop.page.press("Space", { key: " ", alt: true });

    await shop.page.press("ArrowRight");

    await shop.page.press("Enter", { text: "\r" });

    expect(await shop.page.evaluate(`${editor}.ariaLabel`)).toBe(
      `Comment on ${whole}`,
    );

    expect(await shop.page.evaluate(logged)).toContain("Confident: Approved");

    await shop.page.press("Escape");

    await toggleList();

    expect(
      await shop.page.evaluate(
        `${layer}.shadowRoot.querySelector('.list').innerText`,
      ),
    ).toMatch(/To send · 1\s+The whole page\s+Approved/u);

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
      expect(await shop.page.evaluate(status)).toBe(
        "0 comments, 1 to keep or drop",
      );
    });

    await openBar();

    await shop.page.click(buttonNamed("Page"));

    expect(await shop.page.evaluate(`${fieldNamed("Confident")}?.value`)).toBe(
      "",
    );
  },
);

test("a comment is kept as a draft until closed, then reopened, changed and removed", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('a')", "Too quiet");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        page: "/",
        entries: [said("Confident", "Too quiet")],
        draft: true,
        element: {
          tag: "a",
          text: "Read more",
          heading: "Families",
        },
      },
    ]);
  });

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([{ draft: false }]);
  });

  await pick();

  await shop.page.click("document.querySelector('a')");

  await shop.page.click(buttonNamed("Comment"));

  expect(await shop.page.evaluate(logged)).toContain("Confident: Too quiet");

  await shop.page.click(meaningNamed("Unsure"));

  await shop.page.call("Input.insertText", { text: "Or a button?" });

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        entries: [
          said("Confident", "Too quiet"),
          said("Unsure", "Or a button?"),
        ],
        draft: false,
      },
    ]);
  });

  await shop.page.click(`${layer}.shadowRoot.querySelector('.mark')`);

  await shop.page.click(buttonNamed("Delete"));

  await shop.page.click(buttonNamed("Delete for good"));

  await vi.waitFor(async () => {
    expect(await readComments()).toEqual([]);
  });
});

test("an open comment comes back after a reload, and one whose element is gone is counted and listed", async () => {
  await open(shop.project.address);

  await comment("document.querySelectorAll('li button')[1]", "Which one?");

  await reload();

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(`${fieldNamed("Confident")}?.value`)).toBe(
      "Which one?",
    );
  });

  await shop.page.press("Escape");

  await redraw(["Citadel"]);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(status)).toBe("1 comment, 1 not showing");
  });

  await toggleList();

  await vi.waitFor(async () => {
    expect(
      await shop.page.evaluate(
        `${layer}.shadowRoot.querySelector('.list').textContent`,
      ),
    ).toMatch(/Which one\?.*its element not showing now/u);
  });
});

test("Send saves first, and refuses while the server does not", async () => {
  const path = join(shop.project.folder, "comments.json");

  await open(shop.project.address);

  await mkdir(shop.project.folder, { recursive: true });

  await writeFile(path, "{ broken");

  await comment("document.querySelector('h1')", "Good");

  await openBar();

  await shop.page.click(buttonNamed("Send 1"));

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(outcome)).toBe(
      "Not saved, not sent: the server refused. Kept in this browser until saved.",
    );
  });

  expect(await shop.page.evaluate(`${editor} === null`)).toBe(true);

  await expect(
    readFile(join(shop.project.folder, "sent.json")),
  ).rejects.toThrow("ENOENT");

  await rm(path);

  await shop.page.click(buttonNamed("Send again 1"));

  await vi.waitFor(async () => {
    expect(
      await readFile(join(shop.project.folder, "sent.json"), "utf-8"),
    ).toContain("at");
  });

  expect(await readComments()).toMatchObject([
    { entries: [said("Confident", "Good")], draft: false },
  ]);
});

test("a comment whose element is only hidden is counted until it shows again", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('a')", "Say why");

  await shop.page.press("Escape");

  await shop.page.evaluate("document.querySelector('a').hidden = true");

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(status)).toBe("1 comment, 1 not showing");
  });

  await shop.page.evaluate("document.querySelector('a').hidden = false");

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(status)).toBe("1 comment");
  });
});

test("a comment emptied then opened again from its mark is gone, rather than written in for nothing", async () => {
  const mark = `${layer}.shadowRoot.querySelector('.mark')`;

  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Hasty");

  await shop.page.press("Escape");

  await shop.page.click(mark);

  await shop.page.click(`${editor}.querySelector("button.line")`);

  await shop.page.click(buttonNamed("Remove"));

  await shop.page.click(mark);

  expect(await shop.page.evaluate(`${editor} === null`)).toBe(true);

  await expect.poll(readComments).toEqual([]);
});

test("a reload right after typing loses nothing, even while the server saves nothing", async () => {
  await open(shop.project.address);

  await mkdir(shop.project.folder, { recursive: true });

  await writeFile(join(shop.project.folder, "comments.json"), "{ broken");

  await comment("document.querySelector('h1')", "First");

  await reload();

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(`${fieldNamed("Confident")}?.value`)).toBe(
      "First",
    );
  });

  await shop.page.click(buttonNamed("Save"));

  await vi.waitFor(async () => {
    await shop.page.click(`${layer}.shadowRoot.querySelector(".mark")`);
  });

  await shop.page.click(meaningNamed("Unsure"));

  await shop.page.call("Input.insertText", { text: "Second" });

  await reload();

  await vi.waitFor(async () => {
    expect(
      await shop.page.evaluate(
        `[...${logged}, ${fieldNamed("Unsure")}?.value]`,
      ),
    ).toEqual(["Confident: First", "Second"]);
  });
});

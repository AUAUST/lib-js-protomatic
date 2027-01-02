import { rm } from "node:fs/promises";
import { join } from "node:path";
import type { ServerResponse } from "node:http";

import { expect, test, vi } from "vitest";

import { sleep, toBoolean } from "@auaust/toolkit";
import { endsWith, raw } from "@auaust/toolkit/string";

import {
  editor,
  foot,
  handle,
  layer,
  longLimit,
  shopPage,
  status,
} from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { createGestures } from "#tests/helpers/createGestures.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { holdPhone } from "#tests/helpers/holdPhone.ts";
import { logged } from "#tests/helpers/logged.ts";
import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const {
  openBar,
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

interface Box {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

test(
  "a comment done frees its element, and comes back as new only once amended",
  { timeout: longLimit },
  async () => {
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
      expect(await shop.page.evaluate(status)).toBe(
        "0 comments, 1 to keep or drop",
      );
    });

    await comment(title, "Now bolder");

    await send();

    const { stdout } = await waitForSend();

    expect(stdout).toContain("1 written or changed, 1 other unchanged");

    expect(stdout).toContain("confident: Now bolder");

    expect(await readComments()).toMatchObject([
      { entries: [said("Confident", "Larger")] },
      { entries: [said("Confident", "Now bolder")] },
    ]);

    await rm(join(shop.project.folder, "reported.json"));

    expect((await waitForSend()).stdout).not.toContain("Larger");

    const listed = `[...${layer}.shadowRoot.querySelectorAll('.list h2')].find((title) => title.textContent.startsWith('For you')).nextElementSibling`;

    await toggleList();

    await shop.page.click(listed);

    expect(await shop.page.evaluate(logged)).toContain("Confident: Larger");

    await shop.page.press("Escape");

    expect(await shop.page.evaluate(status)).toBe(
      "1 comment, 1 to keep or drop",
    );

    await toggleList();

    await shop.page.click(listed);

    await shop.page.call("Input.insertText", { text: "Still " });

    expect(await shop.page.evaluate(status)).toBe("2 comments");

    await send();

    const amended = (await waitForSend()).stdout;

    expect(amended).toContain("Still");

    expect(amended).not.toContain("Now bolder");
  },
);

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

    const answered = `${layer}.shadowRoot.querySelector('.list .entry small')?.textContent`;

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

    await pick();

    await shop.page.click(title);

    await shop.page.call("Input.insertText", { text: "A third larger" });

    await vi.waitFor(async () => {
      expect(await readComments()).toMatchObject([
        {
          entries: [said("Confident", "Larger")],
          replies: [{ text: "A third larger" }],
        },
      ]);
    });
  },
);

test("the panel of a comment tells its answer above the fields, while its author writes and after a reload", async () => {
  const told = `${editor}?.querySelector('.log .line:last-child > span')?.textContent`;

  const written = `${fieldNamed("Confident")}.value`;

  const second = { timeout: 1000 };

  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  await waitForSend();

  const [{ id }] = await readComments();

  await shop.page.click(`${layer}.shadowRoot.querySelector('.mark')`);

  expect(await shop.page.evaluate(`Boolean(${editor})`)).toBe(true);

  expect(await shop.page.evaluate(told)).toBe("ConfidentLarger");

  await shop.page.call("Input.insertText", { text: "Much " });

  const amended = await shop.page.evaluate(written);

  await answer([id], "awaiting", "Which size?");

  await expect
    .poll(() => shop.page.evaluate(told), second)
    .toMatch(/^Awaiting you, .+: Which size\?$/u);

  expect(await shop.page.evaluate(written)).toBe(amended);

  expect(
    await shop.page.evaluate(
      `${editor}.querySelector('.log').getBoundingClientRect().bottom <= ${fieldNamed("Confident")}.getBoundingClientRect().top`,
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

  expect(await shop.page.evaluate(told)).toMatch(/^You, .+: Twice Much $/u);

  await send();

  expect((await waitForSend()).stdout).toMatch(
    /Agent, awaiting its author since \S+: Which size\?\nconfident: Larger\nAsked now, \S+, confident: Twice Much/u,
  );
});

test(
  "a reply opens a comment done again, and stays asked under an answer given while it is written",
  { timeout: longLimit },
  async () => {
    const mark = `${layer}.shadowRoot.querySelector('.mark')`;

    const listed = `${layer}.shadowRoot.querySelector('.list .entry')`;

    const told = `${editor}?.querySelector('.log .line:last-child > span')?.textContent`;

    const reply = `${fieldNamed("Reply")}?.value`;

    const isHeld = `${layer}.shadowRoot.activeElement === ${fieldNamed("Reply")}`;

    await open(shop.project.address);

    await comment("document.querySelector('h1')", "Larger");

    await send();

    await waitForSend();

    const [{ id }] = await readComments();

    await answer([id], "done", "Now 32px");

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(`${mark}.dataset.state`)).toBe("done");
    });

    await toggleList();

    await shop.page.click(listed);

    expect(await shop.page.evaluate(isHeld)).toBe(true);

    await shop.page.call("Input.insertText", { text: "Too large" });

    await send();

    const first = (await waitForSend()).stdout;

    expect(first).toMatch(
      /Agent, done since \S+: Now 32px\nconfident: Larger\nAsked now, \S+, confident: Too large\n/u,
    );

    await vi.waitFor(async () => {
      await shop.page.click(mark);
    });

    expect(await shop.page.evaluate(logged)).toContainEqual(
      expect.stringMatching(/^You, .+: Too large$/u),
    );

    await shop.page.click(`${editor}.querySelector("button.line:last-child")`);

    await shop.page.call("Input.insertText", { text: " still" });

    await vi.waitFor(async () => {
      expect((await readComments())[0].replies).toMatchObject([
        { text: "Too large still" },
      ]);
    });

    expect((await printOpen()).stdout).toMatch(
      /Asked now, \S+ \(draft, may stop short\), confident: Too large still\n/u,
    );

    const { stdout } = await answer([id], "done", "Now 28px");

    expect(stdout).toMatch(new RegExp(raw`Still open, .+: ${id}\n`, "u"));

    await expect
      .poll(() => shop.page.evaluate(told))
      .toMatch(/Done, .+: Now 28px$/u);

    expect(await shop.page.evaluate(reply)).toBe("Too large still");

    await send();

    expect((await waitForSend()).stdout).toMatch(
      /Agent, done since \S+: Now 28px\nconfident: Larger\nAsked now, \S+, confident: Too large still\n/u,
    );

    await answer([id], "awaiting", "26px?");

    await shop.page.press("Escape");

    await vi.waitFor(async () => {
      await shop.page.click(mark);

      expect(await shop.page.evaluate(logged)).toContainEqual(
        expect.stringMatching(/^You, .+: Too large still$/u),
      );
    });

    expect(await shop.page.evaluate(reply)).toBe("");

    await shop.page.call("Input.insertText", { text: "Yes" });

    await shop.page.press("Escape");

    await toggleList();

    expect(
      await shop.page.evaluate(`${listed}.querySelector('small').textContent`),
    ).toMatch(/^You, .+: Yes$/u);

    await vi.waitFor(async () => {
      expect((await readComments())[0].replies).toMatchObject([
        { text: "Too large still" },
        { text: "Yes" },
      ]);
    });
  },
);

/**
 * Writes in a field whichever page has the focus of the browser.
 */
function writeIn(name: string, text: string): string {
  return `(() => {
    const field = ${fieldNamed(name)};
    field.value = "${text}";
    field.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
  })()`;
}

test(
  "a reply being written in one window is kept by another changing its comment",
  { timeout: longLimit },
  async () => {
    await open(shop.project.address);

    const other = await shop.openPage();

    await createGestures(
      () => other,
      () => shop.project.folder,
    ).open(shop.project.address);

    await comment("document.querySelector('h1')", "Larger");

    await send();

    await waitForSend();

    const [{ id }] = await readComments();

    await answer([id], "awaiting", "Which size?");

    try {
      const openMark = `${layer}.shadowRoot.querySelector('.mark').click()`;

      await vi.waitFor(async () => {
        await shop.page.evaluate(openMark);

        expect(
          await shop.page.evaluate(`Boolean(${fieldNamed("Reply")})`),
        ).toBe(true);
      });

      await shop.page.evaluate(writeIn("Reply", "32px"));

      await vi.waitFor(async () => {
        await other.evaluate(openMark);

        expect(await other.evaluate(logged)).toContainEqual(
          expect.stringMatching(/: 32px$/u),
        );
      });

      await other.click(buttonNamed("Change Confident Larger"));

      await other.evaluate(writeIn("Change", "Bigger"));

      await vi.waitFor(async () => {
        expect(await readComments()).toMatchObject([
          {
            entries: [said("Confident", "Bigger")],
            replies: [{ text: "32px" }],
          },
        ]);
      });
    } finally {
      await other.close();
    }
  },
);

test("a comment amended while the agent acts on it stays open", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  await waitForSend();

  const [{ id }] = await readComments();

  await comment("document.querySelector('h1')", "Much ");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect((await readComments())[0].entries[1].text).toContain("Much");
  });

  await answer([id]);

  await reload();

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(status)).toBe("1 comment");
  });

  await send();

  expect((await waitForSend()).stdout).toContain("Much");
});

test(
  "a handled comment stays marked until kept or dropped, a Keep taken back reporting nothing",
  { timeout: longLimit },
  async () => {
    const mark = `${layer}.shadowRoot.querySelector('.mark')`;

    const entry = `${layer}.shadowRoot.querySelector('.list .entry')`;

    const judging = `${editor}.querySelector('.judgement')`;

    await open(shop.project.address);

    await comment("document.querySelector('h1')", "Larger");

    await send();

    await waitForSend();

    const [{ id }] = await readComments();

    await answer([id], "done", "Set to 40px", "--proof");

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(`${mark}?.dataset.state`)).toBe("done");

      expect(await shop.page.evaluate(`${mark}.ariaLabel`)).toMatch(
        /Done as a proof, .*: Set to 40px/u,
      );
    });

    await expect(
      shop.protomatic("proofs", shop.project.folder),
    ).rejects.toMatchObject({
      stdout: expect.stringContaining(`${id}, `),
    });

    await shop.page.click(mark);

    await shop.page.click(buttonNamed("Delete"));

    expect(await shop.page.evaluate(`${editor}.textContent`)).toContain(
      "What was answered goes too. Its proof stays in the code.",
    );

    await shop.page.click(buttonNamed("Cancel deleting"));

    await shop.page.click(buttonNamed("Keep"));

    expect(await shop.page.evaluate(editor)).toBeNull();

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(mark)).toBeNull();
    });

    await toggleList();

    await shop.page.click(entry);

    await shop.page.click(buttonNamed("Keep"));

    expect(await shop.page.evaluate(editor)).not.toBeNull();

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(status)).toBe(
        "0 comments, 1 to keep or drop",
      );

      const [saved] = await readComments();

      expect(saved.judgement.choice).toBeNull();
    });

    expect((await printOpen()).stdout).toContain("No comment is open");

    await shop.page.click(fieldNamed("Reply"));

    await shop.page.call("Input.insertText", { text: "Too heavy" });

    await shop.page.click(buttonNamed("Drop"));

    expect(await shop.page.evaluate(editor)).toBeNull();

    expect(await shop.page.evaluate(mark)).toBeNull();

    await toggleList();

    expect(
      await shop.page.evaluate(
        `${layer}.shadowRoot.querySelector('.list').textContent`,
      ),
    ).toMatch(/To send · 1.*Dropped/u);

    await shop.page.click(entry);

    expect(await shop.page.evaluate(`${buttonNamed("Drop")}.ariaPressed`)).toBe(
      "true",
    );

    expect(await shop.page.evaluate(`${editor}.textContent`)).toContain(
      "Too heavy",
    );

    await send();

    const { stdout } = await waitForSend();

    expect(stdout).toContain(": dropped by its author");

    expect(stdout).toContain("1 kept or dropped");

    expect(stdout).toMatch(
      /Asked now, .*: Too heavy\nAsked now, .*Drop: .*Take out the proof/u,
    );

    await expect(
      shop.protomatic("proofs", shop.project.folder),
    ).rejects.toMatchObject({
      stdout: expect.stringContaining("dropped, to take out"),
    });

    await answer([id]);

    expect(
      (await shop.protomatic("proofs", shop.project.folder)).stdout,
    ).toContain("No proof is left");

    await toggleList();

    await vi.waitFor(async () => {
      expect(
        await shop.page.evaluate(
          `${layer}.shadowRoot.querySelector('.list').textContent`,
        ),
      ).toMatch(/Settled · 1.*Dropped, restored/u);
    });

    expect(await shop.page.evaluate(mark)).toBeNull();

    await shop.page.click(`${layer}.shadowRoot.querySelector('.list summary')`);

    await shop.page.click(entry);

    expect(await shop.page.evaluate(`${judging}.hidden`)).toBe(true);
  },
);

test(
  "a Keep taken back once a report told it is sent alone, then is to keep or drop again",
  { timeout: longLimit },
  async () => {
    const sending = buttonNamed("Send 1");

    async function isSendOffered(): Promise<boolean> {
      return toBoolean(await shop.page.evaluate(`${sending} !== undefined`));
    }

    await open(shop.project.address);

    await comment("document.querySelector('h1')", "Larger");

    await send();

    await waitForSend();

    const [{ id }] = await readComments();

    await answer([id], "done", "Set to 40px", "--proof");

    const mark = `${layer}.shadowRoot.querySelector('.mark')`;

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(`${mark}?.dataset.state`)).toBe("done");
    });

    await shop.page.click(mark);

    await shop.page.click(buttonNamed("Keep"));

    await send();

    expect((await waitForSend()).stdout).toContain(": kept by its author");

    await toggleList();

    await shop.page.click(`${layer}.shadowRoot.querySelector('.list .entry')`);

    await shop.page.click(buttonNamed("Keep"));

    await openBar();

    await vi.waitFor(async () => {
      expect(await isSendOffered()).toBe(true);
    });

    await send();

    const { stdout } = await waitForSend();

    expect(stdout).toContain("Keep or Drop taken back: 1.");

    expect(stdout).toContain(": Keep taken back by its author");

    expect(stdout).toContain("give it no answer");

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(status)).toBe(
        "0 comments, 1 to keep or drop",
      );
    });

    expect(await isSendOffered()).toBe(false);

    expect((await printOpen()).stdout).toContain("No comment is open");
  },
);

test("on a phone, a tap outside the list closes it, a dialog of the page open or not, and a comment opened from it shows its element", async () => {
  const list = `${layer}.shadowRoot.querySelector('.list:not([hidden])')`;

  const isListed = `${list} !== null`;

  const title = "document.querySelector('h1')";

  async function openList(): Promise<void> {
    if (await shop.page.evaluate(`${buttonNamed("Pick")} === undefined`)) {
      await shop.page.tap(handle);
    }

    await shop.page.tap(buttonNamed("More"));

    await shop.page.tap(buttonNamed(await shop.page.evaluate(status)));

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(isListed)).toBe(true);
    });
  }

  async function tapOutside(): Promise<void> {
    await shop.page.evaluate(
      "document.body.append(Object.assign(document.createElement('i'), { id: 'outside', style: 'position: fixed; left: 2px; bottom: 2px; width: 4px; height: 4px' }))",
    );

    await shop.page.tap("document.querySelector('#outside')");

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(isListed)).toBe(false);
    });
  }

  await open(shop.project.address);

  await comment(title, "Larger");

  await holdPhone(shop.page);

  await openList();

  await tapOutside();

  await shop.page.evaluate("document.querySelector('dialog').showModal()");

  await openList();

  await tapOutside();

  await openList();

  await shop.page.tap(`${list}.querySelector('.entry')`);

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(isListed)).toBe(false);

    expect(await shop.page.evaluate(`${editor} !== null`)).toBe(true);
  });

  expect(
    await shop.page.evaluate(`(() => {
      const { top, bottom } = ${title}.getBoundingClientRect();
      const panel = ${editor}.getBoundingClientRect();
      return top >= 0 && bottom <= innerHeight && (panel.top >= bottom || panel.bottom <= top);
    })()`),
  ).toBe(true);
});

test("on a phone, what awaits its author is reviewed from the bar, read without the keyboard, and deleted only once asked again", async () => {
  const isDue = `${handle}.classList.contains('due')`;

  const box = (name: string) => {
    return `${buttonNamed(name)}.getBoundingClientRect().toJSON()`;
  };

  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await shop.page.press("Escape");

  await send();

  expect(await shop.page.evaluate(isDue)).toBe(false);

  const [{ id }] = await readComments();

  await answer([id], "done", "One step up");

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(isDue)).toBe(true);
  });

  await holdPhone(shop.page);

  expect(
    await shop.page.evaluate(
      `${buttonNamed("Review 1")}?.querySelector(".count.due")?.textContent`,
    ),
  ).toBe("1");

  await shop.page.tap(buttonNamed("Review 1"));

  await shop.page.tap(
    `${layer}.shadowRoot.querySelector('.list:not([hidden]) .entry')`,
  );

  expect(
    await shop.page.evaluate(
      `${editor}.contains(${layer}.shadowRoot.activeElement)`,
    ),
  ).toBe(false);

  const pressed = await shop.page.evaluate<Box>(box("Delete"));

  await shop.page.tap(buttonNamed("Delete"));

  const cancelling = await shop.page.evaluate<Box>(box("Cancel deleting"));

  expect(cancelling.left).toBeLessThan(pressed.left);

  expect(cancelling).toMatchObject({
    top: pressed.top,
    right: pressed.right,
    bottom: pressed.bottom,
  });

  expect(await shop.page.evaluate(`${editor}.textContent`)).toContain(
    "What was answered goes too.",
  );

  await shop.page.tap(buttonNamed("Cancel deleting"));

  await shop.page.tap(foot);

  expect(await shop.page.evaluate(editor)).toBeNull();

  expect(await readComments()).toHaveLength(1);
});

test("the title and the foot of a panel stay in reach whatever its length", async () => {
  await open(shop.project.address);

  for (const words of ["Larger", "Bolder", "Darker", "Wider", "Quieter"]) {
    await comment("document.querySelector('h1')", words);
  }

  const openKeyboard = await holdPhone(shop.page);

  await openKeyboard(400);

  await vi.waitFor(async () => {
    expect(
      await shop.page.evaluate(`(() => {
        const inView = (each) => {
          const { top, bottom } = each.getBoundingClientRect();
          return top >= 0 && bottom <= 360;
        };
        const log = ${editor}.querySelector('.log');
        return log.scrollHeight > log.clientHeight && inView(${editor}.querySelector('header')) && inView(${editor}.querySelector('footer'));
      })()`),
    ).toBe(true);
  });
});

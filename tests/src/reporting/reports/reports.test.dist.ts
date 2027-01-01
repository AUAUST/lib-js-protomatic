import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test, vi } from "vitest";

import { split } from "@auaust/toolkit/string";

import { shopPage } from "#tests/constants.ts";
import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const {
  protomatic,
  comment,
  open,
  send,
  readComments,
  answer,
  waitForSend,
  printOpen,
} = shop;

test("a report leads from an element with no name of its own to the script drawing it", async () => {
  await writeFile(
    join(shop.project.root, "draw.js"),
    `const holder = document.createElement("div");
holder.dataset.part = "count";
holder.append(document.createElement("i"));
holder.firstChild.textContent = String(6 * 7);
document.body.append(holder);
`,
  );

  await writeFile(
    join(shop.project.root, "unloaded.js"),
    `export const holder = '<div data-part="count"><i>42</i></div>';\n`,
  );

  await open(shop.project.address);

  await shop.page.evaluate(
    `new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "/draw.js";
      script.onload = () => resolve(true);
      document.head.append(script);
    })`,
  );

  const waiting = waitForSend();

  await comment("document.querySelector('[data-part] > i')", "Too small");

  await send();

  const { stdout } = await waiting;

  expect(stdout).toMatch(/Written: \S+\/draw\.js:2 \(data-part, around it/u);

  expect(stdout).toMatch(/Scripts naming it, [^\n]*?: \S+\/draw\.js:2 /u);

  expect(stdout).not.toContain("unloaded.js");

  expect(
    await readFile(join(shop.project.folder, "comments.json"), "utf-8"),
  ).not.toContain("/draw.js");

  const [{ id }] = await readComments();

  const styled = await protomatic("styles", shop.project.folder, id);

  expect(styled.stdout).toMatch(/Written: \S+\/draw\.js:2 /u);

  expect(styled.stdout).toMatch(
    /Scripts naming it, [^\n]*?: \S+\/draw\.js:2 /u,
  );
});

test("a Send ends the wait with the comments not reported yet, each with the places to edit", async () => {
  await open(shop.project.address);

  const waiting = waitForSend();

  await comment("document.querySelectorAll('li')[1]", "Too tight");

  await send();

  const { stdout } = await waiting;

  expect(stdout).toContain("1 written or changed, 0 others unchanged");

  expect(stdout).toContain("confident: Too tight");

  expect(stdout).toMatch(/Written: \S+\/index\.html:16 \(text “Arzier”\)/u);

  expect(stdout).toMatch(
    /Element: li, .+\n {2}\S+\/shop\.css:7 & > li \{ padding: var\(--gap\) \}\n {2}:11 @media \(width > 1px\) ul > li \{ color: teal \}\n {2}--gap: 12px\n/u,
  );

  expect(stdout).toMatch(
    /Parent: ul, .+\n {2}\S+\/shop\.css:3 ul \{ --gap: 12px; :4 padding: 0 \}/u,
  );

  expect(stdout).not.toMatch(/box-sizing|color: red|Not found/u);
});

test("a report tells what else each rule of an element draws, the files using it, and the others of its job looking otherwise", async () => {
  await shop.restart({
    page: `<!doctype html>
<title>Buttons</title>
<link rel="stylesheet" href="/buttons.css">
<button class="buy">Buy</button> <button class="buy">Try</button>
<button class="buy small">Hint</button> <button class="buy" hidden>Gone</button>
<input id="name"> <input type="text" class="small"> <input type="checkbox" class="small">
<x-card></x-card> <x-card></x-card>
<script>
  customElements.define("x-card", class extends HTMLElement {
    connectedCallback() {
      this.attachShadow({ mode: "open" }).innerHTML = "<style>.price { color: teal }</style><b class=price>60</b>";
    }
  });
</script>`,
    files: {
      "buttons.css": ".buy { font-size: 16px; padding: 8px }\n.small { padding: 4px }",
      "cart.js": "draw({ class: 'buy' });",
    },
    server: {
      cors: {},
    },
  });

  await open(shop.project.address);

  await comment("document.querySelector('.buy')", "Larger");

  await shop.page.press("Escape");

  await comment("document.querySelector('#name')", "Larger");

  await shop.page.press("Escape");

  await comment(
    "document.querySelector('x-card').shadowRoot.querySelector('.price')",
    "Darker",
  );

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toMatch(
    /Reach of its rules:\n {2}\.buy draws 4 here, used in (?=[^\n]*index\.html)(?=[^\n]*cart\.js)/u,
  );

  expect(stdout).toMatch(
    /Other button of the page: 1× as button\.buy\.small, padding 4px \(here 8px\)/u,
  );

  expect(stdout).toMatch(
    /Other input\[type=text\] of the page: 1× as input\.small, padding 4px/u,
  );

  expect(stdout).toContain(".price draws 2 here");
});

test("a Send stays to be reported until a wait has printed it", async () => {
  await open(shop.project.address);

  const stopped = new AbortController();

  const waiting = waitForSend(stopped.signal);

  stopped.abort();

  await expect(waiting).rejects.toThrow("aborted");

  await comment("document.querySelector('h1')", "Larger");

  await send();

  expect((await waitForSend()).stdout).toContain("confident: Larger");

  await comment("document.querySelector('price-tag')", "Bolder");

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain("1 written or changed, 1 other unchanged");

  expect(stdout).toContain("confident: Bolder");

  expect(stdout).not.toContain("Larger");
});

test("open comments are printed again at will, those no report told apart, leaving the next wait as it was", async () => {
  expect((await printOpen()).stdout).toContain("No comment is saved");

  await open(shop.project.address);

  await comment("document.querySelectorAll('li')[1]", "Too tight");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { entries: [said("Confident", "Too tight")] },
    ]);
  });

  const unsent = (await printOpen()).stdout;

  expect(unsent).toContain(
    "Not done: 0 already reported by `wait` or kept for later or for the code, 1 not",
  );

  expect(unsent).toContain("Places not found: no Send told");

  expect(unsent).not.toContain("protomatic answer");

  await send();

  await waitForSend();

  await comment("document.querySelector('h1')", "Larger");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { entries: [said("Confident", "Too tight")] },
      { entries: [said("Confident", "Larger")] },
    ]);
  });

  await writeFile(join(shop.project.root, "index.html"), `\n\n${shopPage}`);

  const [{ id }] = await readComments();

  const { stdout } = await printOpen();

  expect((await printOpen()).stdout).toBe(stdout);

  const [told, untold] = split(stdout, "Not reported yet");

  expect(told).toMatch(/Written: \S+\/index\.html:18 \(text “Arzier”\)/u);

  expect(told).toContain(`Id: ${id}\n`);

  expect(told).toContain(
    `pnpm protomatic answer ${shop.project.folder} <id>… --state done\n`,
  );

  expect(told).not.toContain("Larger");

  expect(untold).toContain("confident: Larger");

  await send();

  const next = (await waitForSend()).stdout;

  expect(next).toContain("1 written or changed, 1 other unchanged");

  expect(next).toContain("confident: Larger");

  await answer(
    (await readComments()).map((saved: { id: string }) => {
      return saved.id;
    }),
  );

  expect((await printOpen()).stdout).toContain("all 2 saved are done");
});

test("a comment saved without its source is reported, saying what is missing", async () => {
  await mkdir(shop.project.folder, { recursive: true });

  await writeFile(
    join(shop.project.folder, "comments.json"),
    JSON.stringify({
      sessions: [
        {
          id: "session",
        },
      ],
      visits: [
        {
          id: "visit",
          session: "session",
          address: shop.project.address,
        },
      ],
      comments: [
        {
          id: "a",
          visit: "visit",
          unsure: "Too red?",
        },
      ],
    }),
  );

  await writeFile(
    join(shop.project.folder, "sent.json"),
    JSON.stringify({ at: "now" }),
  );

  const { stdout } = await waitForSend();

  expect(stdout).toContain("unsure: Too red?");

  expect(stdout).toContain("Rules not found");

  expect(stdout).toContain("Places not found");
});

test("a report names the neighbours of a value on a scale, and shows a line holding part of a text", async () => {
  await shop.restart({
    page: shopPage.replace("Families", "<b>Families</b> in print"),
    files: {
      "shop.css": "h1 { font-size: var(--text-large); }",
    },
    scales: [
      {
        written: ["var(--text-*)"],
        steps: {
          huge: "64px",
          large: "32px",
          small: "12px",
        },
      },
    ],
    server: {
      cors: {},
    },
  });

  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Larger");

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain(
    "On a scale: var(--text-large) 32px (next: var(--text-small) 12px, var(--text-huge) 64px)",
  );

  expect(stdout).toContain("written there: <h1><b>Families</b> in print</h1>");
});

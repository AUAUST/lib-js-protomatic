import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { repeat } from "@auaust/toolkit/string";

import { shopPage, shopStyles } from "#tests/constants.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { comment, open, send, checkEdit, waitForSend } = shop;

test(
  "a check tells what an edit changed, what it left broken, or that nothing changed",
  { timeout: 30_000 },
  async () => {
    const marked = `${shopStyles}li > ::before, li:hover > ::before { content: "·"; }`;

    await shop.restart({
      page: shopPage,
      files: {
        "shop.css": marked,
      },
      server: {
        cors: {},
        watch: {},
      },
    });

    await open(shop.project.address);

    await comment("document.querySelectorAll('li')[1]", "More air");

    await send();

    await waitForSend();

    const sheet = join(shop.project.root, "shop.css");

    expect((await checkEdit()).stdout).toMatch(
      /li “Arzier Buy”: nothing changed/u,
    );

    await writeFile(sheet, marked.replace("--gap: 12px", "--gap: 20px"));

    const { stdout } = await checkEdit();

    expect(stdout).toMatch(/Edited since the Send of \S+: \S+shop\.css:3\n/u);

    expect(stdout).toMatch(/li “Arzier Buy”: size .+padding-top 12px → 20px/u);

    expect(stdout).toMatch(/Also moved 0,\d+: li/u);

    await comment("document.querySelector('h1')", "Shorter");

    await shop.page.press("Escape");

    await send();

    await waitForSend();

    const later = (await checkEdit()).stdout;

    expect(later).toMatch(/li “Arzier Buy”: size .+padding-top 12px → 20px/u);

    expect(later).toMatch(/h1 “Families”, since \S+: nothing changed/u);

    expect(later).toMatch(/Edited since the Send of \S+: \S+shop\.css:3\n/u);

    await writeFile(sheet, `@import "./nowhere.css";\n${marked}`);

    await expect(checkEdit()).rejects.toMatchObject({
      code: 1,
      stdout: expect.stringMatching(/^Error in \S+shop\.css:1: .*nowhere/u),
    });

    await writeFile(sheet, marked);

    await writeFile(
      join(shop.project.root, "index.html"),
      shopPage.replace(
        "window.reached = [];",
        "window.reached = [];\n missing();",
      ),
    );

    await expect(checkEdit()).rejects.toMatchObject({
      code: 1,
      stdout: expect.stringContaining("missing is not defined"),
    });

    await writeFile(join(shop.project.root, "index.html"), shopPage);

    expect((await checkEdit()).stdout).toContain("nothing changed");

    await shop.page.call("Page.navigate", { url: "about:blank" });

    expect((await checkEdit()).stdout).toMatch(
      /On a step opened again.+\n.+li “Arzier Buy”: nothing changed\n/u,
    );
  },
);

test(
  "a check tells what changed inside an element of the same size, and ignores a file deleted with its import",
  { timeout: 30_000 },
  async () => {
    const card = `.card { width: 300px; height: 600px; } .dot { width: 10px; height: 10px; }
.card:hover:not(:active) { color: red; }`;

    const words = repeat("word ", 60);

    const page = `<!doctype html><link rel="stylesheet" href="/card.css">
<section class="card"><p>${words}end</p><div class="dot"></div></section>
<script type="module" src="/main.js"></script>`;

    await shop.restart({
      page,
      files: {
        "card.css": card,
        "main.js": 'import "./extra.js";',
        "extra.js": "globalThis.extra = 1;",
      },
      server: {
        cors: {},
        watch: {},
      },
    });

    const main = join(shop.project.root, "main.js");

    await open(shop.project.address);

    await comment("document.querySelector('.card')", "Bigger dot");

    await send();

    await waitForSend();

    expect((await checkEdit()).stdout).toContain("nothing changed");

    await writeFile(
      join(shop.project.root, "card.css"),
      card.replace("width: 10px", "width: 24px"),
    );

    expect((await checkEdit()).stdout).toMatch(
      /in div\.dot: size 10×10 → 24×10\n/u,
    );

    await writeFile(
      join(shop.project.root, "index.html"),
      page.replace("end</p>", "END</p>"),
    );

    expect((await checkEdit()).stdout).toMatch(/text “….*end” → “….*END”/u);

    await writeFile(main, "globalThis.extra = 2;");

    await rm(join(shop.project.root, "extra.js"));

    expect((await checkEdit()).stdout).not.toContain("Error in");
  },
);

test(
  "a check tells an edit to a focus style from the focus coming or going",
  { timeout: 30_000 },
  async () => {
    const field = "document.querySelector('[tabindex]')";

    const sheet = `div { --ring: 0; padding: 2px; box-shadow: 0 0 0 var(--ring) teal; }
div:focus { --ring: 3px; }`;

    await shop.restart({
      page: shopPage.replace(
        "<ul>",
        '<div tabindex="0"><b>Seats</b></div><ul>',
      ),
      files: {
        "shop.css": sheet,
      },
      server: {
        cors: {},
        watch: {},
      },
    });

    await open(shop.project.address);

    await comment(field, "Clearer");

    await send();

    await shop.page.evaluate(`${field}.focus()`);

    await waitForSend();

    expect((await checkEdit()).stdout).toMatch(/“Seats”: nothing changed\n/u);

    await shop.page.evaluate(`${field}.blur()`);

    const { stdout } = await checkEdit();

    expect(stdout).toMatch(
      /“Seats”: nothing changed \(not counted, .+box-shadow.+\)\n/u,
    );

    expect(stdout).not.toContain("→");

    await writeFile(
      join(shop.project.root, "shop.css"),
      sheet.replace("padding: 2px", "padding: 9px").replace("3px", "5px"),
    );

    expect((await checkEdit()).stdout).toMatch(
      /“Seats”: size .+padding-top 2px → 9px.+under div:focus: --ring: 3px; → --ring: 5px; \(not counted/u,
    );

    await shop.page.evaluate(`${field}.focus()`);

    const focused = await checkEdit();

    expect(focused.stdout).toMatch(
      /“Seats”: size .+box-shadow .+3px.+ → .+5px/u,
    );

    expect(focused.stdout).not.toContain("not counted");
  },
);

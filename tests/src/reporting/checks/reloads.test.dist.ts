import { writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";
import type { Plugin } from "vite";

import { isPlainObject } from "@auaust/toolkit";
import { raw } from "@auaust/toolkit/string";

import { shopPage, shopStyles } from "#tests/constants.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const {
  comment,
  reload,
  open,
  send,
  readComments,
  checkEdit,
  waitForSend,
} = shop;

test(
  "a check measures every commented step, whichever the author's page shows",
  { timeout: 60_000 },
  async () => {
    const steps = `<!doctype html>
<title>Steps</title>
<link rel="stylesheet" href="/steps.css">
<main></main>
<script>
  const step = sessionStorage.getItem("step") ?? "who";
  document.querySelector("main").innerHTML = step === "who" ? "<h1>Who</h1>" : "<h2>How many</h2>";
</script>`;

    const sheet = "h1 { padding: 2px; }\nh2 { padding: 3px; }\n";

    await shop.restart({
      page: steps,
      files: {
        "steps.css": sheet,
      },
      server: {
        cors: {},
        watch: {},
      },
    });

    const edited = join(shop.project.root, "steps.css");

    await open(shop.project.address);

    await comment("document.querySelector('h1')", "More air");

    await shop.page.press("Escape");

    await shop.page.evaluate("sessionStorage.setItem('step', 'count')");

    await reload();

    await comment("document.querySelector('h2')", "More air too");

    await send();

    await waitForSend();

    const saved = await readComments();

    await writeFile(
      edited,
      sheet.replace("2px", "20px").replace("3px", "30px"),
    );

    const shown = (await checkEdit()).stdout;

    expect(shown).toMatch(
      /In the page its author has open:\n- \S+ h2 “How many”: size .+padding-top 3px → 30px/u,
    );

    expect(shown).toMatch(
      /On a step opened again.+\n- \S+ h1 “Who”: since the comment, size .+; now padding 20px/u,
    );

    await writeFile(
      join(shop.project.root, "index.html"),
      steps.replace("</script>", 'if (step === "who") missing();\n</script>'),
    );

    await expect(checkEdit()).rejects.toMatchObject({
      code: 1,
      stdout: expect.stringMatching(
        new RegExp(
          raw`^Error in [^,]+, met on the step of ${saved[0].id}: .*missing is not defined\n(?!Error)`,
          "u",
        ),
      ),
    });

    await writeFile(join(shop.project.root, "index.html"), steps);

    await shop.page.call("Page.navigate", { url: "about:blank" });

    await writeFile(join(shop.project.root, "index.html"), `${steps}\n`);

    const closed = (await checkEdit()).stdout;

    expect(closed).not.toContain("a page its author has open");

    expect(closed).toMatch(/h1 “Who”: since the comment, .+padding 20px/u);

    expect(closed).toMatch(/h2 “How many”: .+padding-top 3px → 30px/u);

    expect(await readComments()).toEqual(saved);
  },
);

test.for(["before", "after"] as const)(
  "a check waits for a reload a plugin set up %s holds back, or says it never came",
  { timeout: 60_000 },
  async (place) => {
    let isPassing = true;

    const holdReloads: Plugin = {
      name: "hold-reloads",
      configureServer({ environments: { client } }) {
        const send: (
          ...sent: readonly unknown[]
        ) => void = client.hot.send.bind(client.hot);

        client.hot.send = (...sent: readonly unknown[]) => {
          const [payload] = sent;

          if (isPlainObject(payload) && payload.type === "full-reload") {
            setTimeout(() => {
              if (isPassing) {
                send(...sent);
              }
            }, 1500);
          } else {
            send(...sent);
          }
        };
      },
    };

    const script = "document.querySelectorAll('li span')[1].id = 'named';\n";

    await shop.restart({
      page: `${shopPage}<script src="/draw.js"></script>`,
      files: {
        "shop.css": shopStyles,
        "draw.js": script,
      },
      server: {
        cors: {},
        watch: {},
      },
      [place]: holdReloads,
    });

    const file = join(shop.project.root, "draw.js");

    await open(shop.project.address);

    await comment("document.querySelectorAll('li')[1]", "Shorter");

    await send();

    await waitForSend();

    await writeFile(
      file,
      `${script}document.querySelector('#named').textContent = 'Arz';\nmissing();\n`,
    );

    await expect(checkEdit()).rejects.toMatchObject({
      code: 1,
      stdout: expect.stringMatching(
        /^Error in \S+draw\.js:3: .*missing is not defined\n(?:.*\n)*In the page its author has open:\n.*text “Arzier Buy” → “Arz Buy”/u,
      ),
    });

    isPassing = false;

    await writeFile(file, script);

    const { stdout } = await checkEdit();

    expect(stdout).toContain("Left out: a page its author has open");

    expect(stdout).not.toContain("In the page its author has open");

    expect(stdout).toContain("On a step opened again");
  },
);

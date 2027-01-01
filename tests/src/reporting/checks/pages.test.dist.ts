import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";
import type { Plugin } from "vite";

import { includes } from "@auaust/toolkit/string";

import { status } from "#tests/constants.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const {
  comment,
  reload,
  open,
  send,
  checkEdit,
  protomatic,
  waitForSend,
} = shop;

test(
  "every page its author has open answers a check, signed in and reloaded when stale, a password page never told as the step",
  { timeout: 60_000 },
  async () => {
    const steps = `<!doctype html>
<title>Steps</title>
<main></main>
<script>
  const step = sessionStorage.getItem("step") ?? "who";
  document.querySelector("main").innerHTML = step === "who" ? "<h1>Who</h1>" : "<h2>How many</h2><p>Seats</p>";
  document.querySelector("main").firstChild.style.padding = "AIR";
</script>`;

    /**
     * Draws the pages from a file Vite knows nothing of, for who gave
     * the password.
     */
    const store: Plugin = {
      name: "store",
      configureServer({ middlewares }) {
        middlewares.use((request, response, next) => {
          const isPage = includes(request.headers.accept ?? "", "text/html");

          if (isPage && !includes(request.headers.cookie ?? "", "password=")) {
            response.setHeader("content-type", "text/html");

            response.end(
              "<!doctype html><title>Store</title><form><input type=password></form>",
            );
          } else {
            next();
          }
        });
      },
      async transformIndexHtml(html, { server }) {
        const air = await readFile(
          join(server?.config.root ?? "", "air.txt"),
          "utf-8",
        );

        return html.replace("AIR", () => air);
      },
    };

    await shop.restart({
      page: steps,
      files: {
        "air.txt": "2px",
      },
      server: {
        cors: {},
        watch: {},
      },
      before: store,
    });

    const { address, root } = shop.project;

    await shop.page.call("Page.navigate", { url: address });

    await expect.poll(() => shop.page.evaluate("document.title")).toBe("Store");

    await shop.page.evaluate("document.cookie = 'password=given'");

    await open(address);

    await comment("document.querySelector('h1')", "More air");

    await shop.page.press("Escape");

    await shop.page.evaluate("sessionStorage.setItem('step', 'count')");

    await reload();

    await comment("document.querySelector('h2')", "More air too");

    await send();

    const other = await shop.openPage();

    await other.call("Page.navigate", { url: address });

    await expect.poll(() => other.evaluate(status)).toMatch(/^2 comments/u);

    await waitForSend();

    await shop.page.press("Escape");

    await comment("document.querySelector('p')", "Being written");

    await writeFile(join(root, "air.txt"), "20px");

    const { stdout } = await checkEdit();

    expect(stdout).toMatch(/h1 “Who”: .*padding-top 2px → 20px/u);

    expect(stdout).toMatch(/h2 “How many”: .*padding-top 2px → 20px/u);

    expect(stdout).not.toContain("On a step opened again");

    await expect
      .poll(() => shop.page.evaluate(`${fieldNamed("Confident")}?.value`))
      .toBe("Being written");

    await shop.page.evaluate("window.isStale = true");

    await other.evaluate("window.isStale = true");

    expect((await protomatic("reload", shop.project.folder)).stdout).toContain(
      "Reloaded: 2 open",
    );

    expect(await shop.page.evaluate("window.isStale")).toBeUndefined();

    expect(await other.evaluate("window.isStale")).toBeUndefined();

    await other.close();

    await shop.page.call("Page.navigate", { url: "about:blank" });

    const closed = (await checkEdit()).stdout;

    expect(closed).toContain("It may not be the step's page");

    expect(closed).toMatch(/h1 “Who”: not measured/u);

    expect(closed).not.toContain("does not show there now");
  },
);

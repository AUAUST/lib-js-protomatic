import { execFile } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

import { afterAll, beforeAll, expect, onTestFinished, test, vi } from "vitest";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { startProject } from "#tests/helpers/startProject.ts";

const run = promisify(execFile);

vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

const command = resolve("dist/bin/protomatic.mjs");

const tool = resolve("node_modules/@playwright/cli/playwright-cli.js");

const page = `<!doctype html>
<title>Shop</title>
<button style="position: fixed; inset: 0" onclick="document.title = 'Pressed'">Buy</button>`;

let folder: string;

let project: Awaited<ReturnType<typeof startProject>>;

function protomatic(...parameters: string[]) {
  return run(process.execPath, [command, ...parameters], { cwd: folder });
}

function browser(...parameters: string[]) {
  return protomatic("browser", ...parameters);
}

async function evaluate(expression: string): Promise<unknown> {
  const { stdout } = await browser("--raw", "eval", `() => ${expression}`);

  return JSON.parse(stdout);
}

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "protomatic-consumer-"));

  await mkdir(join(folder, ".playwright"));

  await writeFile(
    join(folder, ".playwright/cli.config.json"),
    JSON.stringify({
      browser: { initScript: ["own.js"], initPage: ["own.cjs"] },
    }),
  );

  await writeFile(
    join(folder, ".playwright/own.js"),
    "window.own = (window.own ?? 0) + 1;",
  );

  await writeFile(
    join(folder, ".playwright/own.cjs"),
    "exports.default = ({ page }) => page.addInitScript('window.ownPage = true;');",
  );

  project = await startProject({ page });
});

afterAll(async () => {
  await browser("close");

  await project.stop();

  await rm(folder, { recursive: true });
});

test("a page an agent drives holds no layer, and runs the project's own scripts once", async () => {
  await browser("open", project.address);

  await browser("reload");

  expect(
    await evaluate(
      "[document.querySelector('script[src*=\"overlay.js\"]') !== null, document.querySelector('protomatic-layer') === null, window.own, window.ownPage]",
    ),
  ).toEqual([true, true, 1, true]);

  const { stdout } = await browser(
    "--raw",
    "run-code",
    `async (page) => {
      const second = await page.context().newPage();
      await second.goto(${JSON.stringify(project.address)});
      await second.close();
      const context = await page.context().browser().newContext();
      const other = await context.newPage();
      await other.goto(${JSON.stringify(project.address)});
      const layers = await other.locator("protomatic-layer").count();
      const runs = await other.evaluate("window.own");
      await context.close();
      return { layers, runs };
    }`,
  );

  expect(JSON.parse(stdout)).toEqual({ layers: 0, runs: 1 });

  await browser("click", "getByRole('button', { name: 'Buy' })");

  expect(await evaluate("document.title")).toBe("Pressed");

  await expect(readdir(project.folder)).rejects.toThrow("ENOENT");
});

test("a session holds the layer on request only, the request kept from the browser tool", async () => {
  onTestFinished(async () => {
    await browser("-s=layer", "close");
  });

  await browser("-s=layer", "open", project.address, "--layer");

  const { stdout } = await browser(
    "-s=layer",
    "--raw",
    "eval",
    "() => document.querySelectorAll('protomatic-layer').length",
  );

  expect(JSON.parse(stdout)).toBe(1);

  await expect(
    browser("-s=layer", "goto", project.address, "--layer"),
  ).rejects.toThrow("--layer goes with open or attach");
});

const tea = `<!doctype html>
<meta name="viewport" content="width=device-width"><title>Tea</title>
<h1>Tea</h1>
<script>
  window.told = [];
  window.protomatic = {
    personas: [{ name: "Vera", story: "Buys tea" }, { name: "Omar", story: "Knows the shop" }],
    applyPersona: ({ name }, cause) => told.push(name + " " + cause),
    variants: [{ name: "A", principle: "One at a time" }, { name: "B", principle: "All at once" }],
    applyVariant: ({ name }) => told.push(name),
    actions: [{ label: "Fill", run: () => told.push("filled") }],
  };
</script>`;

/**
 * Serves a page declaring all it can, tried in a session of its own, where
 * scripts then run.
 */
async function startTrying(session: string) {
  const shop = await startProject({ page: tea });

  onTestFinished(async () => {
    await browser(`-s=${session}`, "close");

    await shop.stop();
  });

  return {
    shop,
    open: () => {
      return browser(
        `-s=${session}`,
        "open",
        shop.address,
        "--try",
        "--mobile",
      );
    },
    /**
     * Runs a script given the page and what presses entries of its bar in turn.
     */
    async runScript(script: string): Promise<unknown> {
      const { stdout } = await browser(
        `-s=${session}`,
        "--raw",
        "run-code",
        `async (page) => {
          const layer = page.locator("protomatic-layer");
          const press = async (...names) => {
            await page.getByRole("button", { name: /^Protomatic/ }).click();
            for (const name of names) {
              await layer.locator(".menu").getByText(new RegExp("^" + name)).click();
            }
          };
          ${script}
        }`,
      );

      return JSON.parse(stdout);
    },
  };
}

test("a session tries what a page declares, its verdicts included", async () => {
  const { open, runScript } = await startTrying("try");

  await open();

  const tried = await runScript(`
    const story = await layer.locator(".story").innerText();
    await press("⋯", "Fill");
    await press("⋯", "Persona: Vera", "Omar");
    await press("⋯", "Persona: Omar", "Restart");
    await press("Variant: A", "B: All at once");
    const told = await page.evaluate("window.told");
    await press("Variant: B");
    const offered = await layer.evaluate(({ shadowRoot }) => {
      return shadowRoot.querySelector(".menu").parentNode.textContent;
    });
    return { story, told, offered };
  `);

  expect(tried).toEqual({
    story: expect.stringContaining("Buys tea"),
    told: ["Vera load", "A", "filled", "Omar choice", "Omar restart", "B"],
    offered: expect.stringMatching(/Keep B.*Drop B/su),
  });
});

test("a session trying a page beside its author changes none of their comments and never answers check", async () => {
  const { shop, open, runScript } = await startTrying("beside");

  onTestFinished(async () => {
    await browser("-s=author", "close");
  });

  await browser("-s=author", "open", shop.address, "--layer");

  await browser(
    "-s=author",
    "--raw",
    "run-code",
    `async (page) => {
      await page.getByRole("button", { name: /^Protomatic/ }).click();
      await page.getByRole("menuitem", { name: "Pick" }).click();
      await page.mouse.click(20, 40);
      await page.getByText("Comment", { exact: true }).click();
      await page.keyboard.type("Too bare");
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: /^Protomatic/ }).click();
      await page.getByRole("menuitem", { name: "Send 1" }).click();
      await page.getByText("✓ Sent").waitFor();
    }`,
  );

  await protomatic("wait", shop.folder);

  const saved = join(shop.folder, "comments.json");

  async function readSaved(): Promise<readonly unknown[]> {
    return [await readdir(shop.folder), await readFile(saved, "utf-8")];
  }

  const before = await readSaved();

  await open();

  await runScript(`
    await press("⋯", "Persona: Vera", "Omar");
    await press("Variant: A", "B: All at once");
    return page.evaluate(() => {
      document.querySelector("h1").style.color = "red";
      return null;
    });
  `);

  expect(await readSaved()).toEqual(before);

  const { stdout } = await protomatic("check", shop.folder);

  expect(stdout).toMatch(
    /In the page its author has open:\n- .+: nothing changed/u,
  );
});

test("what a session tries to comment is held by its page alone, and never sent", async () => {
  const { shop, open, runScript } = await startTrying("held");

  await open();

  const held = await runScript(`
    page.setDefaultTimeout(3000);
    const requests = [];
    page.on("request", (request) => requests.push(request.method() + " " + request.url()));
    await page.evaluate(() => {
      localStorage.setItem("protomatic:left", "theirs");
      const heard = window.heard = [];
      new BroadcastChannel("protomatic:pages:" + new URL("@protomatic/", location.href).href)
        .addEventListener("message", ({ data }) => heard.push(data));
    });
    await page.getByRole("button", { name: /^Protomatic/ }).tap();
    await layer.getByRole("textbox", { name: /^A comment/ }).fill("Too bare");
    await page.getByRole("menuitem", { name: "Pick", exact: true }).tap();
    const title = await page.locator("h1").boundingBox();
    await page.touchscreen.tap(title.x + 10, title.y + 10);
    await layer.getByRole("menuitem", { name: "Pick this element" }).tap();
    const panel = layer.locator(".editor");
    await panel.waitFor();
    const opening = await panel.innerText();
    await page.keyboard.type(", and cold");
    await page.waitForTimeout(1500);
    const panels = [opening, await panel.innerText()];
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: /^Protomatic/ }).tap();
    await page.getByRole("menuitem", { name: "Send 1" }).tap();
    const outcome = await layer.locator(".outcome").innerText();
    const marks = await layer.locator(".mark").count();
    const stored = await page.evaluate(() => [{ ...localStorage }, { ...sessionStorage }]);
    const heard = await page.evaluate("window.heard");
    await page.reload();
    const left = await layer.locator(".mark").count();
    return { requests: requests.filter((each) => /@protomatic\\/(?!overlay)/.test(each)), panels, outcome, marks, stored, heard, left };
  `);

  const trial = expect.stringMatching(
    /^(?!.*(?:Saved|Saves as|Saving|Kept in)).*A trial: held by this page alone, never saved/su,
  );

  expect(held).toEqual({
    requests: [],
    panels: [trial, trial],
    outcome: "Not sent: this is a trial, held by this page alone.",
    marks: 1,
    stored: [
      { "protomatic:left": "theirs" },
      { "protomatic:story-closed": "true" },
    ],
    heard: [],
    left: 0,
  });

  await expect(readdir(shop.folder)).rejects.toThrow("ENOENT");
});

test("a session takes one of --try and --layer", async () => {
  await expect(
    browser("-s=both", "open", project.address, "--try", "--layer"),
  ).rejects.toThrow("--try and --layer exclude each other");
});

test("help leads to the browser", async () => {
  const { stdout } = await protomatic("--help");

  expect(stdout).toContain("protomatic browser open <url>");

  expect(stdout).toContain("?protomatic-variant=<name>");
});

test.for([
  ["--help"],
  ["open", "--help"],
  ["--version"],
  ["list", "--json"],
  ["list", "--verbose", "--next"],
  ["open", "--headed=yes"],
  ["nope"],
])("the browser tool answers %j as it does alone", async (parameters) => {
  const [through, alone] = await awaitAll(
    map([[command, "browser"], [tool]], (program) => {
      return run(process.execPath, [...program, ...parameters], {
        cwd: folder,
      }).catch(({ code, stdout, stderr }) => {
        return {
          code,
          stdout,
          stderr,
        };
      });
    }),
  );

  expect(through).toEqual(alone);
});

test("a server bound to a host Vite does not tell as local is reached", async () => {
  const bound = await startProject({
    page,
    server: { host: "127.1" },
  });

  onTestFinished(() => bound.stop());

  const { origin } = new URL(bound.address);

  const { status } = await fetch(new URL("/@protomatic/send", origin), {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({ address: bound.address }),
  });

  expect(status).toBe(204);

  const { stdout } = await protomatic("reload", bound.folder);

  expect(stdout).toContain("No page to reload");
});

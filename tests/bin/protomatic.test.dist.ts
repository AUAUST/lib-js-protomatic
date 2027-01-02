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

test("a session tries what a page declares beside its author, leaving no comment and never answering check", async () => {
  const shop = await startProject({
    page: `<!doctype html>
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
</script>`,
  });

  onTestFinished(async () => {
    await awaitAll([browser("-s=author", "close"), browser("-s=try", "close")]);

    await shop.stop();
  });

  async function press(...names: readonly string[]): Promise<void> {
    await browser(
      "-s=try",
      "--raw",
      "run-code",
      `async (page) => {
        await page.getByRole("button", { name: /^Protomatic/ }).click();
        for (const name of ${JSON.stringify(names)}) {
          await page.locator("protomatic-layer .menu").getByText(new RegExp("^" + name)).click();
        }
      }`,
    );
  }

  async function read(expression: string): Promise<unknown> {
    const {
      stdout,
    } = await browser("-s=try", "--raw", "eval", `() => ${expression}`);

    return JSON.parse(stdout);
  }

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

  await browser("-s=try", "open", shop.address, "--try", "--mobile");

  const root = "document.querySelector('protomatic-layer').shadowRoot";

  expect(await read(`${root}.querySelector('.story').innerText`)).toContain(
    "Buys tea",
  );

  await press("⋯", "Fill");

  await press("⋯", "Persona: Vera", "Omar");

  await press("⋯", "Persona: Omar", "Restart");

  await press("Variant: A", "B: All at once");

  expect(await read("window.told")).toEqual([
    "Vera load",
    "A",
    "filled",
    "Omar choice",
    "Omar restart",
    "B",
  ]);

  await press("Variant: B");

  expect(
    await read(`${root}.querySelector('.menu').parentNode.textContent`),
  ).not.toMatch(/Keep B|Drop B|Pick|Send/u);

  expect(await readSaved()).toEqual(before);

  await read("document.querySelector('h1').style.color = 'red'");

  const { stdout } = await protomatic("check", shop.folder);

  expect(stdout).toMatch(
    /In the page its author has open:\n- .+: nothing changed/u,
  );

  await expect(
    browser("-s=both", "open", shop.address, "--try", "--layer"),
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

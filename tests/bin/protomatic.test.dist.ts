import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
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

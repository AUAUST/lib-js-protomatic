import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

import { afterAll, beforeAll, expect, test, vi } from "vitest";

import { startProject } from "#tests/helpers/startProject.ts";

const run = promisify(execFile);

vi.setConfig({ testTimeout: 30_000, hookTimeout: 30_000 });

const command = resolve("dist/bin/protomatic.mjs");

const page = `<!doctype html>
<title>Shop</title>
<button style="position: fixed; inset: 0" onclick="document.title = 'Pressed'">Buy</button>`;

let folder: string;

let project: Awaited<ReturnType<typeof startProject>>;

function protomatic(...parameters: string[]) {
  return run(process.execPath, [command, ...parameters], { cwd: folder });
}

async function evaluate(expression: string): Promise<unknown> {
  const { stdout } = await protomatic("--raw", "eval", `() => ${expression}`);

  return JSON.parse(stdout);
}

beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), "protomatic-consumer-"));

  await mkdir(join(folder, ".playwright"));

  await writeFile(
    join(folder, ".playwright/cli.config.json"),
    JSON.stringify({
      browser: { initScript: ["own.js"] },
    }),
  );

  await writeFile(join(folder, ".playwright/own.js"), "window.own = true;");

  project = await startProject({ page });
});

afterAll(async () => {
  await protomatic("close");

  await project.stop();

  await rm(folder, { recursive: true });
});

test("a page an agent drives holds no layer, and keeps the project's own scripts", async () => {
  await protomatic("open", project.address);

  await protomatic("reload");

  expect(
    await evaluate(
      "[document.querySelector('script[src*=\"overlay.js\"]') !== null, document.querySelector('protomatic-layer') === null, window.own]",
    ),
  ).toEqual([true, true, true]);

  await protomatic("click", "getByRole('button', { name: 'Buy' })");

  expect(await evaluate("document.title")).toBe("Pressed");

  await expect(readdir(project.folder)).rejects.toThrow("ENOENT");
});

test("help begins with how to start, and a refused command fails", async () => {
  const { stdout } = await protomatic("--help");

  expect(stdout).toMatch(/^protomatic - .*protomatic open <url>.*Usage:/su);

  await expect(protomatic("nope")).rejects.toMatchObject({ code: 1 });
});

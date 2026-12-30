import { rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, onTestFinished, test } from "vitest";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { startProject } from "#tests/helpers/startProject.ts";

const page = `<!doctype html>
<link rel="stylesheet" href="/card.css">
<!-- <script type="module" src="/old.js"></script> -->
<script type="module"
  src=./main.js></script>
<script src="/plain.js?v=1"></script>
<script type="module" src="/kept.js"></script>`;

async function startServed() {
  const project = await startProject({
    page,
    files: {
      "card.css": "p { color: teal; }",
      "main.js": 'import "./part.js";',
      "part.js": 'import "./deep.js";',
      "deep.js": "globalThis.deep = 1;",
      "old.js": "globalThis.old = 1;",
      "plain.js": "globalThis.plain = 1;",
      "kept.js": "globalThis.kept = 1;",
    },
    before: {
      name: "base",
      config: () => {
        return { base: "/shop/" };
      },
    },
    server: {
      cors: {},
      watch: {},
    },
  });

  onTestFinished(() => project.stop());

  const { origin } = new URL(project.address);

  async function load(path: string, accept = "*/*"): Promise<void> {
    const response = await fetch(new URL(path, project.address), {
      headers: { accept },
    });

    await response.text();
  }

  await load(".", "text/html");

  await load("card.css", "text/css");

  await load("main.js");

  await load("part.js");

  await load("deep.js");

  await load("old.js");

  await load("plain.js?v=1");

  await load("kept.js");

  async function check(): Promise<unknown> {
    const response = await fetch(
      new URL("@protomatic/check", project.address),
      {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: "[]",
      },
    );

    const { failures } = (await response.json()) as {
      failures: readonly { message: string; file: string; lines: number[] }[];
    };

    return map(failures, ({ message, file, lines }) => {
      return [/\w+\.(?:js|css)/u.exec(message)?.[0], file, lines];
    });
  }

  return {
    check,
    write: (name: string, text: string) => {
      return writeFile(join(project.root, name), text);
    },
    remove: (...names: readonly string[]) => {
      return awaitAll(map(names, (name) => rm(join(project.root, name))));
    },
  };
}

test("a check tells each script and style deleted where a page still names it, until it does not", async () => {
  const { check, write, remove } = await startServed();

  await remove("card.css", "main.js", "old.js", "plain.js");

  const told = await check();

  expect(told).toHaveLength(3);

  expect(told).toEqual(
    expect.arrayContaining([
      ["card.css", expect.stringMatching(/index\.html$/u), [2]],
      ["main.js", expect.stringMatching(/index\.html$/u), [5]],
      ["plain.js", expect.stringMatching(/index\.html$/u), [6]],
    ]),
  );

  await write("index.html", "<!doctype html>");

  expect(await check()).toEqual([]);
});

test("a check ignores files deleted with their import, those they alone imported included", async () => {
  const { check, write, remove } = await startServed();

  await write("main.js", "globalThis.main = 2;");

  await remove("part.js", "deep.js");

  expect(await check()).toEqual([]);
});

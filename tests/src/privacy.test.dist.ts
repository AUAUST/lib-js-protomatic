import { execFile } from "node:child_process";
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import type { AddressInfo } from "node:net";

import { afterAll, beforeAll, expect, test, vi } from "vitest";

import { last } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { openBrowser } from "#tests/helpers/openBrowser.ts";
import { startProject } from "#tests/helpers/startProject.ts";

const run = promisify(execFile);

const layer = "document.querySelector('protomatic-layer')";

const bar = `${layer}.shadowRoot.querySelector('.menu.row')`;

const status = `${layer}?.shadowRoot.querySelector('.handle')?.title`;

const handle = `${layer}.shadowRoot.querySelector('.handle')`;

function buttonNamed(name: string): string {
  return `[...${layer}.shadowRoot.querySelectorAll('button')].find((button) => (button.ariaLabel ?? button.firstChild.data) === '${name}')`;
}

const sendButton = `[...(${bar}?.querySelectorAll('button') ?? [])].find((button) => button.textContent.startsWith('Send '))`;

let keys: string;

let project: Awaited<ReturnType<typeof startProject>>;

let browser: Awaited<ReturnType<typeof openBrowser>>;

let store: Server;

let address: string;

/**
 * A store page of its own origin, over http, whose scripts and styles come from
 * a Vite over https, its comments saved out of Vite's root.
 */
beforeAll(async () => {
  keys = await mkdtemp(join(tmpdir(), "protomatic-keys-"));

  const [key, cert] = [join(keys, "key.pem"), join(keys, "cert.pem")];

  await run("openssl", [
    "req",
    "-x509",
    "-newkey",
    "rsa:2048",
    "-nodes",
    "-days",
    "1",
    "-subj",
    "/CN=localhost",
    "-keyout",
    key,
    "-out",
    cert,
  ]);

  project = await startProject({
    folder: `../${last(split(keys, "/")) ?? ""}/comments`,
    files: {
      "shop.css": ".account { padding: 4px; }\n.account p { margin: 0; }",
      "main.js": "import './shop.css';",
    },
    privateElements: ["title", ".customer"],
    privateParameters: ["key"],
    server: {
      cors: {},
      https: { key: await readFile(key), cert: await readFile(cert) },
    },
  });

  store = createServer((_, response) => {
    response.setHeader("Content-Type", "text/html; charset=utf-8");

    response.end(`<!doctype html><title>Orders of Ann Example</title>
      <meta name="viewport" content="width=device-width">
      <script type="module" src="${project.address}@vite/client"></script>
      <script type="module" src="${project.address}main.js"></script>
      <main class="account"><h1 class="customer">Ann Example</h1>
      <p id="greeting">Welcome <b class="customer" data-name="Ann" aria-label="Ann">Ann Example</b></p>
      <a href="?key=never-kept&amp;page=2" data-next="?key=never-kept&amp;page=2">Orders</a></main>`);
  });

  await new Promise<void>((done) => {
    store.listen(0, "127.0.0.1", done);
  });

  const { port } = store.address() as AddressInfo;

  address = `http://127.0.0.1:${port}/account?key=never-kept&view=all`;

  browser = await openBrowser();
});

afterAll(async () => {
  await browser.close();

  store.close();

  await project.stop();

  await rm(keys, { recursive: true });
});

function command(...parameters: readonly string[]) {
  return run(process.execPath, [
    resolve("dist/bin/protomatic.mjs"),
    ...parameters,
  ]);
}

test.each([
  [
    "desktop",
    {
      width: 1280,
      height: 800,
      mobile: false,
    },
    "document.querySelector('.customer[data-name]')",
  ],
  [
    "phone",
    {
      width: 390,
      height: 844,
      mobile: true,
    },
    "document.querySelector('a')",
  ],
] as const)(
  "a comment on a signed-in page of another origin reaches the session without what is private, on a %s",
  { timeout: 30_000 },
  async (name, size, target) => {
    const page = await browser.openPage();

    await page.call("Emulation.setDeviceMetricsOverride", {
      ...size,
      deviceScaleFactor: 1,
    });

    await page.call("Page.navigate", { url: address });

    await vi.waitFor(async () => {
      expect(await page.evaluate(status)).toMatch(/comment/u);
    });

    const text = `Too small on a ${name}`;

    await page.click(handle);

    await page.click(buttonNamed("Pick"));

    await page.click(target);

    await page.click(buttonNamed("Comment"));

    await page.call("Input.insertText", { text });

    await vi.waitFor(async () => {
      expect(
        await readFile(join(project.folder, "comments.json"), "utf-8"),
      ).toContain(text);
    });

    if (await page.evaluate(`${sendButton} === undefined`)) {
      await page.click(handle);
    }

    await page.click(sendButton);

    await vi.waitFor(() => access(join(project.folder, "sent.json")));

    const { stdout } = await command("wait", project.folder);

    expect(stdout).toContain(text);

    expect(stdout).toMatch(/^Sent \S+ from \S+\/account\?view=all: /u);

    expect(stdout).toMatch(/shop\.css:[12] /u);

    expect(stdout).toContain(
      "Left out, as the project keeps it private: the text of title, .customer; the address parameters key",
    );

    const saved = await readFile(
      join(project.folder, "comments.json"),
      "utf-8",
    );

    expect(saved).toContain('"file": "shop.css"');

    for (const held of [saved, stdout]) {
      expect(held).not.toMatch(/Ann|never-kept/u);
    }

    for (const path of [project.root, tmpdir(), homedir()]) {
      expect(saved).not.toContain(path);
    }

    expect(await readFile(join(project.folder, ".gitignore"), "utf-8")).toBe(
      "sources.json\nsent.json\nreported.json\npassed-on.json\nremoved.json\n",
    );

    await rm(join(project.folder, "sent.json"));

    await page.close();
  },
);

test("an existing .gitignore is kept", async () => {
  const folder = join(keys, "kept");

  const path = join(folder, ".gitignore");

  await mkdir(folder);

  await writeFile(path, "sent.json\n");

  await writeFile(
    join(folder, "comments.json"),
    JSON.stringify({
      sessions: [],
      visits: [],
      comments: [{ id: "a", visit: "visit" }],
    }),
  );

  await command("answer", folder, "a", "--state=done");

  expect(await readFile(path, "utf-8")).toBe("sent.json\n");
});

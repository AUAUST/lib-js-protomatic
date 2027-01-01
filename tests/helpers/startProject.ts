import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  build,
  createServer,
  type InlineConfig,
  type Plugin,
  type ViteDevServer,
} from "vite";
import { vi } from "vitest";

import { protomatic, type Scale } from "@auaust/protomatic";
import { entries } from "@auaust/toolkit/object";

import { allowedOrigin } from "#tests/constants.ts";

const defaultPage = '<!doctype html><title>Page</title><h1>Page</h1><script type="module" src="/main.js"></script>';

interface ProjectOptions {
  page?: string;
  files?: Readonly<Record<string, string>>;
  scales?: readonly Scale[];
  privateStorage?: readonly string[];
  privateElements?: readonly string[];
  privateParameters?: readonly string[];
  /**
   * Where comments are saved, from the root.
   */
  folder?: string;
  server?: InlineConfig["server"];
  css?: InlineConfig["css"];
  /**
   * Those of the project itself, set up before and after the package's.
   */
  before?: Plugin;
  after?: Plugin;
}

/**
 * Waits for the watcher to tell a file written last: until then it may tell those
 * written before it started, reloading the page.
 */
async function outlastWrites({
  watcher,
  config,
}: ViteDevServer): Promise<void> {
  const last = join(config.root, ".started");

  let isTold = false;

  function listen(_: string, path: string): void {
    isTold ||= path === last;
  }

  watcher.on("all", listen);

  await vi.waitFor(
    async () => {
      await writeFile(last, String(performance.now()));

      if (!isTold) {
        throw new Error("The watcher tells no file written");
      }
    },
    { timeout: 5000 },
  );

  watcher.off("all", listen);
}

export async function startProject({
  page = defaultPage,
  files = {},
  scales = [],
  privateStorage = [],
  privateElements = [],
  privateParameters = [],
  folder = "design/comments",
  server = {},
  css = {},
  before,
  after,
}: ProjectOptions = {}) {
  const root = await mkdtemp(join(tmpdir(), "protomatic-"));

  await writeFile(join(root, "index.html"), page);

  await writeFile(join(root, "main.js"), "document.title = 'Ready';");

  for (const [name, text] of entries(files)) {
    await writeFile(join(root, name), text);
  }

  const config: InlineConfig = {
    root,
    configFile: false,
    logLevel: "silent",
    css,
    plugins: [
      before,
      protomatic({
        folder,
        scales,
        privateStorage,
        privateElements,
        privateParameters,
      }),
      after,
    ],
    server: {
      port: 0,
      watch: null,
      cors: { origin: allowedOrigin },
      ...server,
    },
  };

  const vite = await createServer(config);

  await vite.listen();

  if (vite.config.server.watch) {
    await outlastWrites(vite);
  }

  const address = vite.resolvedUrls?.local[0] ?? vite.resolvedUrls?.network[0];

  if (address === undefined) {
    throw new Error("Vite listens on no address");
  }

  return {
    address,
    root,
    folder: join(root, folder),
    build: () => {
      return build({
        ...config,
        build: { outDir: "out" },
      });
    },
    close: () => vite.close(),
    async stop() {
      await vite.close();

      await rm(root, { recursive: true });
    },
  };
}

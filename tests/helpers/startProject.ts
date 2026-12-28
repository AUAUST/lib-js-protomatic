import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { build, createServer, type InlineConfig, type Plugin } from "vite";

import { protomatic, type Scale } from "@auaust/protomatic";
import { entries } from "@auaust/toolkit/object";

import { allowedOrigin } from "#tests/constants.ts";

const defaultPage = '<!doctype html><title>Page</title><h1>Page</h1><script type="module" src="/main.js"></script>';

interface ProjectOptions {
  page?: string;
  files?: Readonly<Record<string, string>>;
  scales?: readonly Scale[];
  privateStorage?: readonly string[];
  server?: InlineConfig["server"];
  css?: InlineConfig["css"];
  /**
   * Those of the project itself, set up before and after the package's.
   */
  before?: Plugin;
  after?: Plugin;
}

export async function startProject({
  page = defaultPage,
  files = {},
  scales = [],
  privateStorage = [],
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
        folder: "design/comments",
        scales,
        privateStorage,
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

  const address = vite.resolvedUrls?.local[0];

  if (address === undefined) {
    throw new Error("Vite listens on no local address");
  }

  return {
    address,
    root,
    folder: join(root, "design/comments"),
    build: () => {
      return build({
        ...config,
        build: { outDir: "out" },
      });
    },
    async stop() {
      await vite.close();

      await rm(root, { recursive: true });
    },
  };
}

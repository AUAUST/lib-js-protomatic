import { readFile, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { extname, join } from "node:path";

import { filter, flat, map, toDeduplicated } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOrSet } from "@auaust/toolkit/maplike";
import { includes } from "@auaust/toolkit/string";

import { createIgnoreReader } from "#project/sources/factories/createIgnoreReader.ts";
import { createRuleReader } from "#project/sources/factories/createRuleReader.ts";
import { listFiles } from "#project/sources/operations/listFiles.ts";
import { linksIn } from "#project/sources/utils/linksIn.ts";
import { resolveSource } from "#project/sources/utils/resolveSource.ts";
import type { SourceReader } from "#project/sources/apis";
import type { SourceScope, TextFile } from "#project/sources/types";

const largest = 512 * 1024;

async function load(file: string): Promise<string | null> {
  try {
    const { size } = await stat(file);

    const text = size > largest ? null : await readFile(file, "utf-8");

    return text !== null && includes(text, "\0") ? null : text;
  } catch {
    return null;
  }
}

export function createSourceReader(scope: SourceScope): SourceReader {
  const texts = new Map<string, Promise<string | null>>();

  const ignores = createIgnoreReader();

  let every: Promise<readonly TextFile[]> | null = null;

  function read(file: string): Promise<string | null> {
    return getOrSet(texts, file, load);
  }

  async function readMarkup(
    files: readonly string[],
  ): Promise<readonly TextFile[]> {
    const markup = filter(toDeduplicated(files), (file) => {
      return extname(file) !== ".css";
    });

    const ignored = await ignores.ignoredAmong(markup);

    const held = await awaitAll(
      map(
        filter(markup, (file) => !ignored.has(file)),
        async (file) => {
          return { file, text: (await read(file)) ?? "" };
        },
      ),
    );

    return filter(held, ({ text }) => text !== "");
  }

  async function fileOf(
    source: string,
    address: string,
  ): Promise<string | null> {
    for (const path of resolveSource(source, address, scope, homedir())) {
      if ((await read(path)) !== null) {
        return path;
      }
    }

    return null;
  }

  async function isIgnored(file: string): Promise<boolean> {
    const ignored = await ignores.ignoredAmong([file]);

    return ignored.has(file);
  }

  async function isServed(address: string): Promise<boolean> {
    if (
      scope.server === null ||
      new URL(scope.server).port !== new URL(address).port
    ) {
      return false;
    }

    const page = await fileOf(address, address);

    return (
      page !== null || (await read(join(scope.root, "index.html"))) !== null
    );
  }

  async function readLoaded(
    address: string,
    paths: readonly string[] | null,
  ): Promise<readonly TextFile[]> {
    const page = await fileOf(address, address);

    const links = paths ? [] : linksIn((page && (await read(page))) ?? "");

    const named = (
      paths ??
      map(
        filter(links, ({ tag }) => tag === "script"),
        ({ address }) => address,
      )
    );

    const files = await awaitAll(
      map(
        filter(named, (path) => {
          return URL.canParse(path, address);
        }),
        (path) => {
          return fileOf(new URL(path, address).href, address);
        },
      ),
    );

    return readMarkup(
      filter(
        filter([page, ...(paths ? [] : scope.loaded), ...files], (file) => {
          return file !== null;
        }),
        (file) => {
          return !includes(file, "/node_modules/");
        },
      ),
    );
  }

  function readDrawing(): Promise<readonly TextFile[]> {
    return readMarkup(scope.loaded);
  }

  async function readFolders(): Promise<readonly TextFile[]> {
    const listed = await awaitAll(map(scope.folders, listFiles));

    return readMarkup(flat(listed));
  }

  function readEvery(): Promise<readonly TextFile[]> {
    every ??= readFolders();

    return every;
  }

  return {
    fileOf,
    isIgnored,
    isServed,
    readLoaded,
    readDrawing,
    readEvery,
    ...createRuleReader({
      read,
      isIgnored,
      readEvery,
    }),
  };
}

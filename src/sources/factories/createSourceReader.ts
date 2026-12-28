import { readFile, stat } from "node:fs/promises";
import { dirname, extname, join } from "node:path";

import { listFiles } from "#sources/operations/listFiles.ts";
import { parseRules } from "#sources/utils/parseRules.ts";
import { resolveSource } from "#sources/utils/resolveSource.ts";
import { scriptsIn } from "#sources/utils/scriptsIn.ts";
import { styleTextsIn } from "#sources/utils/styleTextsIn.ts";
import type { SourceReader } from "#sources/apis";
import type { AuthoredRule, SourceScope, TextFile } from "#sources/types";

const largest = 512 * 1024;

async function load(file: string): Promise<string | null> {
  try {
    const { size } = await stat(file);

    const text = size > largest ? null : await readFile(file, "utf-8");

    return text?.includes("\0") ? null : text;
  } catch {
    return null;
  }
}

export function createSourceReader(scope: SourceScope): SourceReader {
  const texts = new Map<string, Promise<string | null>>();

  const sheets = new Map<string, Promise<readonly AuthoredRule[]>>();

  let every: Promise<readonly TextFile[]> | null = null;

  function read(file: string): Promise<string | null> {
    const text = texts.get(file) ?? load(file);

    texts.set(file, text);

    return text;
  }

  async function readMarkup(
    files: readonly string[],
  ): Promise<readonly TextFile[]> {
    const held = await Promise.all(
      [...new Set(files)]
        .filter((file) => extname(file) !== ".css")
        .map(async (file) => {
          return { file, text: (await read(file)) ?? "" };
        }),
    );

    return held.filter(({ text }) => text !== "");
  }

  async function fileOf(
    source: string,
    address: string,
  ): Promise<string | null> {
    for (const path of resolveSource(source, address, scope)) {
      if ((await read(path)) !== null) {
        return path;
      }
    }

    return null;
  }

  async function parse(file: string): Promise<readonly AuthoredRule[]> {
    const parsed = styleTextsIn(file, (await read(file)) ?? "").map(
      ({ text, first }) => parseRules(text, file, first),
    );

    const imported = await Promise.all(
      parsed
        .flatMap(({ imports }) => imports)
        .filter((path) => path.startsWith("."))
        .map((path) => rulesOf(join(dirname(file), path))),
    );

    return [...imported.flat(), ...parsed.flatMap(({ rules }) => rules)];
  }

  function rulesOf(file: string): Promise<readonly AuthoredRule[]> {
    const rules = sheets.get(file) ?? parse(file);

    sheets.set(file, rules);

    return rules;
  }

  async function readLoaded(
    address: string,
    paths: readonly string[] | null,
  ): Promise<readonly TextFile[]> {
    const page = await fileOf(address, address);

    const named = paths ?? scriptsIn((page && (await read(page))) ?? "");

    const files = await Promise.all(
      named
        .filter((path) => URL.canParse(path, address))
        .map((path) => fileOf(new URL(path, address).href, address)),
    );

    return readMarkup(
      [page, ...(paths ? [] : scope.loaded), ...files]
        .filter((file) => file !== null)
        .filter((file) => !file.includes("/node_modules/")),
    );
  }

  async function readFolders(): Promise<readonly TextFile[]> {
    const listed = await Promise.all(scope.folders.map(listFiles));

    return readMarkup(listed.flat());
  }

  function readEvery(): Promise<readonly TextFile[]> {
    every ??= readFolders();

    return every;
  }

  return {
    fileOf,
    rulesOf,
    readLoaded,
    readEvery,
  };
}

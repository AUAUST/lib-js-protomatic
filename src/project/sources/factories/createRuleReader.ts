import { dirname, join } from "node:path";

import { filter, flat, flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { getOrSet } from "@auaust/toolkit/maplike";
import { addIfAbsent } from "@auaust/toolkit/setlike";
import { startsWith } from "@auaust/toolkit/string";

import { embeddedStylesIn } from "#project/sources/utils/embeddedStylesIn.ts";
import { parseRules } from "#project/sources/utils/parseRules.ts";
import { styleTextsIn } from "#project/sources/utils/styleTextsIn.ts";
import type { SourceReader } from "#project/sources/apis";
import type { AuthoredRule } from "#project/sources/types";

interface RuleReaderOptions extends Pick<
  SourceReader,
  "isIgnored" | "readEvery"
> {
  read(file: string): Promise<string | null>;
}

export function createRuleReader({
  read,
  isIgnored,
  readEvery,
}: RuleReaderOptions): Pick<SourceReader, "rulesOf" | "embeddedRules"> {
  const sheets = new Map<string, Promise<readonly AuthoredRule[]>>();

  let embedded: Promise<readonly AuthoredRule[]> | null = null;

  /**
   * Reads each file once, `seen` holding those read, as two may import each other.
   */
  async function parse(
    file: string,
    seen: Set<string>,
  ): Promise<readonly AuthoredRule[]> {
    if (!addIfAbsent(seen, file) || (await isIgnored(file))) {
      return [];
    }

    const parsed = map(
      styleTextsIn(file, (await read(file)) ?? ""),
      ({ text, first }) => parseRules(text, file, first),
    );

    const imported = await awaitAll(
      map(
        filter(
          flatMap(parsed, ({ imports }) => {
            return imports;
          }),
          (path) => {
            return startsWith(path, ".");
          },
        ),
        (path) => parse(join(dirname(file), path), seen),
      ),
    );

    return [...flat(imported), ...flatMap(parsed, ({ rules }) => rules)];
  }

  function rulesOf(file: string): Promise<readonly AuthoredRule[]> {
    return getOrSet(sheets, file, () => parse(file, new Set()));
  }

  async function readEmbedded(): Promise<readonly AuthoredRule[]> {
    return flatMap(await readEvery(), ({ file, text }) => {
      return flatMap(embeddedStylesIn(text), (style) => {
        try {
          return parseRules(style.text, file, style.first).rules;
        } catch {
          return [];
        }
      });
    });
  }

  function embeddedRules(): Promise<readonly AuthoredRule[]> {
    embedded ??= readEmbedded();

    return embedded;
  }

  return { rulesOf, embeddedRules };
}

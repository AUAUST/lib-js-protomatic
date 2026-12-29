import {
  every,
  filter,
  find,
  flatMap,
  map,
  some,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { fromEntries, keys } from "@auaust/toolkit/object";

import { splitSelectors } from "#exchange";
import { createComposedPattern } from "#project/sources/utils/createComposedPattern.ts";
import { createMarkPatterns } from "#project/sources/utils/createMarkPatterns.ts";
import { createSelectorKey } from "#project/sources/utils/createSelectorKey.ts";
import { namesIn } from "#project/sources/utils/namesIn.ts";
import type { ElementNames } from "#notes";
import type { SourceReader } from "#project/sources/apis";
import type { RuleUses, TextFile } from "#project/sources/types";

/**
 * The names telling a part, a data attribute only where nothing else does and
 * without its value, which code may set.
 */
function tellingNames(names: ElementNames): ElementNames {
  return {
    ...names,
    attributes: names.id === "" && names.classes.length === 0
      ? fromEntries(map(keys(names.attributes), (name) => [name, ""] as const))
      : {},
  };
}

function patternsOf(names: ElementNames): readonly RegExp[] {
  return map(createMarkPatterns(names), ({ pattern }) => {
    return new RegExp(pattern.source, "u");
  });
}

/**
 * The names each choice of a selector asks of the elements it draws, or of the
 * nearest around them it names, `null` for a choice naming none.
 */
function choicesOf(selector: string): readonly (ElementNames | null)[] {
  return map(splitSelectors(createSelectorKey(selector)), (choice) => {
    const parts = map(
      namesIn(choice.replaceAll(/[+~](?![^([]*[)\]])/gu, " ")),
      tellingNames,
    );

    return find(parts, (names) => patternsOf(names).length > 0) ?? null;
  });
}

/**
 * Finds the files using the rules of a selector, by the names it asks.
 */
export async function findUses(
  selector: string,
  reader: SourceReader,
): Promise<RuleUses> {
  const choices = choicesOf(selector);

  const named = filter(choices, (names) => names !== null);

  if (named.length < choices.length || named.length === 0) {
    return {
      selector,
      files: null,
      possible: [],
    };
  }

  const asked = map(named, patternsOf);

  const composed = map(
    toDeduplicated(
      flatMap(named, ({ id, classes }) => {
        return filter([id, ...classes], Boolean);
      }),
    ),
    createComposedPattern,
  );

  const files: string[] = [];

  const possible: string[] = [];

  function holds({ text }: TextFile, pattern: RegExp): boolean {
    return pattern.test(text);
  }

  for (const file of await reader.readEvery()) {
    if (
      some(asked, (patterns) => {
        return every(patterns, (pattern) => holds(file, pattern));
      })
    ) {
      files.push(file.file);
    } else if (
      some([...asked, composed], (patterns) => {
        return some(patterns, (pattern) => holds(file, pattern));
      })
    ) {
      possible.push(file.file);
    }
  }

  return {
    selector,
    files,
    possible,
  };
}

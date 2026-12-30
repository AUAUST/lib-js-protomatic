import { filter, flatMap, map, toDeduplicated } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { isError } from "@auaust/toolkit/error";
import { groupByToMap } from "@auaust/toolkit/iterable";

import { chooseRules } from "#project/sources/utils/chooseRules.ts";
import { createSelectorKey } from "#project/sources/utils/createSelectorKey.ts";
import type { MatchedRule } from "#notes";
import type { SourceReader } from "#project/sources/apis";
import type {
  AuthoredRule,
  FoundRule,
  FoundRules,
} from "#project/sources/types";

/**
 * Past it, a place says no more where a rule is.
 */
const fewEnough = 3;

interface MatchedRules {
  found: readonly FoundRule[];
  lost: readonly MatchedRule[];
}

function matchRules(
  authored: readonly AuthoredRule[],
  matched: readonly MatchedRule[],
): MatchedRules {
  const written = groupByToMap(authored, ({ key }) => key);

  const asked = groupByToMap(matched, ({ selector }) => {
    return createSelectorKey(selector);
  });

  const found: FoundRule[] = [];

  const lost: MatchedRule[] = [];

  for (const [key, rules] of asked) {
    const same = written.get(key);

    if (same) {
      found.push(...chooseRules(same, rules));
    } else {
      lost.push(...rules);
    }
  }

  return { found, lost };
}

/**
 * Whether a style sheet is a `<style>` element of the page, told by its address.
 */
function isEmbedded(sheet: string, address: string): boolean {
  if (!URL.canParse(sheet)) {
    return false;
  }

  const { origin, pathname } = new URL(sheet);

  const page = new URL(address);

  return origin === page.origin && pathname === page.pathname;
}

async function findInSheet(
  sheet: string | null,
  matched: readonly MatchedRule[],
  address: string,
  reader: SourceReader,
): Promise<FoundRules> {
  function miss(
    rules: readonly MatchedRule[],
    cause: string,
  ): FoundRules["missing"] {
    const selectors = toDeduplicated(map(rules, ({ selector }) => selector));

    return selectors.length === 0
      ? []
      : [
          {
            sheet,
            selectors,
            cause,
          },
        ];
  }

  if (sheet === null) {
    return {
      found: [],
      missing: miss(matched, "a script built their style sheet"),
    };
  }

  const file = await reader.fileOf(sheet, address);

  if (file === null && isEmbedded(sheet, address)) {
    const { found, lost } = matchRules(await reader.embeddedRules(), matched);

    const byKey = groupByToMap(found, ({ key }) => key);

    const told = filter(found, ({ key }) => {
      return (byKey.get(key)?.length ?? 0) <= fewEnough;
    });

    const vague = filter(matched, ({ selector }) => {
      return (byKey.get(createSelectorKey(selector))?.length ?? 0) > fewEnough;
    });

    return {
      found: told,
      missing: [
        ...miss(lost, "no file writes it in a style element"),
        ...miss(vague, "too many files write it in a style element"),
      ],
    };
  }

  if (file === null) {
    return {
      found: [],
      missing: miss(
        matched,
        "no such file on disk: made by a build, or served from elsewhere",
      ),
    };
  }

  if (await reader.isIgnored(file)) {
    return {
      found: [],
      missing: miss(
        matched,
        "git ignores their file, which a build most likely writes over",
      ),
    };
  }

  try {
    const { found, lost } = matchRules(await reader.rulesOf(file), matched);

    return {
      found,
      missing: miss(lost, "made or rewritten by a build, or changed since"),
    };
  } catch (error) {
    const reason = isError(error) ? error.message : String(error);

    return { found: [], missing: miss(matched, `not read as CSS: ${reason}`) };
  }
}

export async function findRules(
  rules: readonly MatchedRule[],
  address: string,
  reader: SourceReader,
): Promise<FoundRules> {
  const results = await awaitAll(
    map([...groupByToMap(rules, ({ file }) => file)], ([sheet, matched]) => {
      return findInSheet(sheet, matched, address, reader);
    }),
  );

  return {
    found: flatMap(results, ({ found }) => found),
    missing: flatMap(results, ({ missing }) => missing),
  };
}

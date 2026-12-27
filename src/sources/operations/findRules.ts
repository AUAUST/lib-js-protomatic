import { chooseRules } from "#sources/utils/chooseRules.ts";
import { createSelectorKey } from "#sources/utils/createSelectorKey.ts";
import type { SourceReader } from "#sources/apis";
import type { FoundRule, FoundRules, MatchedRule } from "#sources/types";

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
    const selectors = [...new Set(rules.map(({ selector }) => selector))];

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

  if (file === null) {
    return {
      found: [],
      missing: miss(
        matched,
        "no such file on disk: made by a build, or served from elsewhere",
      ),
    };
  }

  try {
    const written = Map.groupBy(await reader.rulesOf(file), ({ key }) => key);

    const asked = Map.groupBy(matched, ({ selector }) => {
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

    return {
      found,
      missing: miss(lost, "made or rewritten by a build, or changed since"),
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);

    return { found: [], missing: miss(matched, `not read as CSS: ${reason}`) };
  }
}

export async function findRules(
  rules: readonly MatchedRule[],
  address: string,
  reader: SourceReader,
): Promise<FoundRules> {
  const results = await Promise.all(
    [...Map.groupBy(rules, ({ file }) => file)].map(([sheet, matched]) => {
      return findInSheet(sheet, matched, address, reader);
    }),
  );

  return {
    found: results.flatMap(({ found }) => found),
    missing: results.flatMap(({ missing }) => missing),
  };
}

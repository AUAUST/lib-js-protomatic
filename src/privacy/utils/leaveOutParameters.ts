import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { flatMap, join, map } from "@auaust/toolkit/array";
import { entries, fromEntries } from "@auaust/toolkit/object";
import { endsWith, escapeRegExp, raw } from "@auaust/toolkit/string";

/**
 * Each parameter `names` tells of the addresses a text holds, one written inside
 * another address included.
 */
function createPattern(names: readonly string[]): RegExp {
  const written = flatMap(names, (name) => {
    const isBeginning = endsWith(name, "*");

    const exact = isBeginning ? name.slice(0, -1) : name;

    return map([exact, encodeURIComponent(exact)], (form) => {
      return `${escapeRegExp(form)}${isBeginning ? rest : ""}`;
    });
  });

  return new RegExp(
    raw`(?<lead>[?&#]|%3[Ff]|%26|%23)(?<name>${join(written, "|")})(?:=|%3[Dd])(?:(?!%26|%23)[^&#\s"'<>\\])*`,
    "gu",
  );
}

const rest = raw`(?:(?!%3[Dd]|%26|%23|%3[Ff])[^=?&#\s"'<>\\])*`;

const orphans = /(?<lead>[?#]|%3F|%23)\0+(?:&|%26)|(?:[?&#]|%3F|%26|%23)?\0+/giu;

function decode(name: string): string {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

/**
 * Takes the parameters `names` tells out of every text of `value`, `onLeftOut`
 * hearing the name of each.
 */
export function leaveOutParameters<Value>(
  value: Value,
  names: readonly string[],
  onLeftOut?: (name: string) => void,
): Value;
export function leaveOutParameters(
  value: unknown,
  names: readonly string[],
  onLeftOut?: (name: string) => void,
): unknown {
  if (names.length === 0) {
    return value;
  }

  if (isString(value)) {
    return value
      .replaceAll(
        createPattern(names),
        (_: string, lead: string, name: string) => {
          onLeftOut?.(decode(name));

          return /^(?:&|%26)$/u.test(lead) ? "\0" : `${lead}\0`;
        },
      )
      .replaceAll(orphans, (_: string, lead = "") => lead);
  }

  if (isArray(value)) {
    return map(value, (each) => leaveOutParameters(each, names, onLeftOut));
  }

  return isPlainObject(value)
    ? fromEntries(
        map(entries(value), ([key, each]) => {
          return [key, leaveOutParameters(each, names, onLeftOut)] as const;
        }),
      )
    : value;
}

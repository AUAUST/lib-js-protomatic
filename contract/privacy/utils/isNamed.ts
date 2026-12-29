import { some } from "@auaust/toolkit/array";
import { endsWith, startsWith } from "@auaust/toolkit/string";

/**
 * Whether one of `names`, each exact or a beginning ending in `*`, is of `key`.
 */
export function isNamed(key: string, names: readonly string[]): boolean {
  return some(names, (name) => {
    return endsWith(name, "*")
      ? startsWith(key, name.slice(0, -1))
      : key === name;
  });
}

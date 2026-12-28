import { raw } from "@auaust/toolkit/string";

/**
 * Writes a value as one word of a shell command.
 */
export function quote(value: string): string {
  return /^[\w./-]+$/u.test(value)
    ? value
    : `'${value.replaceAll("'", () => {
        return raw`'\''`;
      })}'`;
}

/**
 * Writes a value as one word of a shell command.
 */
export function quote(value: string): string {
  return /^[\w./-]+$/u.test(value)
    ? value
    : `'${value.replaceAll("'", String.raw`'\''`)}'`;
}

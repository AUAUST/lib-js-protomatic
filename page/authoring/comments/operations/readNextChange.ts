/**
 * The date of a change made now to what was last changed at `previous`, always
 * after it: the newest version of a comment is told by its date, though two
 * changes share a millisecond or another machine's clock is ahead.
 */
export function readNextChange(previous: string): string {
  const now = new Date().toISOString();

  return previous < now
    ? now
    : new Date(Date.parse(previous) + 1).toISOString();
}

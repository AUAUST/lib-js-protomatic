/**
 * A date as its author reads it, short.
 */
export function writeTime(at: string): string {
  return new Date(at).toLocaleString([], {
    dateStyle: "short",
    timeStyle: "short",
  });
}

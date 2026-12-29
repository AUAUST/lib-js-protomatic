import type { Sent } from "#records/comments";

/**
 * Tells what a Send holds, where its author was, and how many saved
 * comments are left out.
 */
export function writeSent(
  sent: Sent | null,
  count: number,
  others: number,
): string {
  const { at, address } = sent ?? { at: "never", address: null };

  return `Sent ${at}${address ? ` from ${address}` : ""}: ${count} written or changed, ${others} other${others === 1 ? "" : "s"} unchanged or needing nothing.`;
}

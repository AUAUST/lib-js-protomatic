import type { Sent } from "#records/comments";

/**
 * Tells what a Send holds, where its author was, and how many saved comments are
 * left out, and how many its author kept or dropped, or took back once told.
 */
export function writeSent(
  sent: Sent | null,
  count: number,
  others: number,
  judged: number,
  takenBack = 0,
): string {
  const { at, address } = sent ?? { at: "never", address: null };

  return `Sent ${at}${address ? ` from ${address}` : ""}: ${count} written or changed, ${others} other${others === 1 ? "" : "s"} unchanged or needing nothing.${judged === 0 ? "" : ` Of those changed, ${judged} kept or dropped.`}${takenBack === 0 ? "" : ` Keep or Drop taken back: ${takenBack}.`}`;
}

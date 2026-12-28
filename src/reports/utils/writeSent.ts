/**
 * Tells what a Send holds, and how many saved comments are left out.
 */
export function writeSent(at: string, count: number, others: number): string {
  return `Sent ${at}: ${count} written or changed, ${others} other${others === 1 ? "" : "s"} unchanged.`;
}

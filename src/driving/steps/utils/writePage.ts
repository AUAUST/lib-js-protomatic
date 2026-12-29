import type { Reached } from "#exchange";

export function writePage({ address, title }: Reached): string {
  return title === "" ? address : `${address} (“${title}”)`;
}

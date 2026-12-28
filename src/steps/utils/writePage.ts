import type { Reached } from "#steps/types";

export function writePage({ address, title }: Reached): string {
  return title === "" ? address : `${address} (“${title}”)`;
}

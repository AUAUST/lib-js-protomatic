import { keptPrivacy } from "#page/privacy/services/keptPrivacy.ts";
import type { Privacy } from "#privacy";

export function readPrivacy(): Privacy {
  return keptPrivacy.read();
}

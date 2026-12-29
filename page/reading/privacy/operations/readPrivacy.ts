import { keptPrivacy } from "#page/reading/privacy/services/keptPrivacy.ts";
import type { Privacy } from "#privacy";

export function readPrivacy(): Privacy {
  return keptPrivacy.read();
}

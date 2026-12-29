import { readPrivacy } from "#page/reading/privacy/operations/readPrivacy.ts";
import { leaveOutParameters } from "#privacy";

/**
 * A value about to leave the page, without the private address parameters.
 */
export function leaveOutPrivate<Value>(
  value: Value,
  onLeftOut?: (name: string) => void,
): Value {
  return leaveOutParameters(value, readPrivacy().parameters, onLeftOut);
}

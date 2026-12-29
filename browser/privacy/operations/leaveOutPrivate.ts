import { leaveOutParameters } from "../../../contract/privacy/utils/leaveOutParameters.ts";
import { readPrivacy } from "./keepPrivate.ts";

/**
 * A value about to leave the page, without the private address parameters.
 */
export function leaveOutPrivate<Value>(
  value: Value,
  onLeftOut?: (name: string) => void,
): Value {
  return leaveOutParameters(value, readPrivacy().parameters, onLeftOut);
}

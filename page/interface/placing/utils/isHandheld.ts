import { handheldQuery } from "#page/interface/placing/constants";

/**
 * Whether the screen is a phone's or alike: a finger its main pointer,
 * which hovers nothing.
 */
export function isHandheld(): boolean {
  return matchMedia(handheldQuery).matches;
}

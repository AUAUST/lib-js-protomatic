import { hostName } from "../constants.ts";

export function isAttached(): boolean {
  return document.querySelector(hostName) !== null;
}

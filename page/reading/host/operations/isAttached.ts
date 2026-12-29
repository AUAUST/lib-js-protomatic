import { hostName } from "#page/reading/host/constants";

export function isAttached(): boolean {
  return document.querySelector(hostName) !== null;
}

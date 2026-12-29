import { hostName } from "#page/host/constants";

export function isAttached(): boolean {
  return document.querySelector(hostName) !== null;
}

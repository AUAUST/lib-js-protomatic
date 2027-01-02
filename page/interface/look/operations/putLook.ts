import { build } from "#page/interface/dom";
import { style } from "#page/interface/look/constants";

/**
 * Lays in the layer the look its parts are drawn with.
 */
export function putLook(root: ShadowRoot): void {
  root.append(build("style", { textContent: style }));
}

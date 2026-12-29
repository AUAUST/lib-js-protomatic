import { filter } from "@auaust/toolkit/array";

/**
 * The style sheets applying where an element is, in the order they apply.
 */
export function sheetsOf(element: Element): readonly CSSStyleSheet[] {
  const root = element.getRootNode();

  const scope = root instanceof ShadowRoot ? root : document;

  return filter(
    [...scope.styleSheets, ...scope.adoptedStyleSheets],
    ({ disabled, media }) => {
      return !disabled && matchMedia(media.mediaText).matches;
    },
  );
}

import { flatMap } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

const derived = /^-webkit-(?!font-smoothing$|line-clamp$|text-fill-color$|text-stroke-)|-(?:inline|block)(?:-|$)|^(?:inline|block)-size$|^(?:min|max)-(?:inline|block)-size$|^(?:width|height|top|right|bottom|left|perspective-origin|transform-origin)$/u;

const followsText = /-color$|^(?:fill|stroke)$/u;

/**
 * The computed styles of an element, without those its box or its text
 * color decides.
 */
export function readStyles(
  element: Element,
  pseudo?: string,
): Readonly<Record<string, string>> {
  const computed = getComputedStyle(element, pseudo);

  return fromEntries(
    flatMap([...computed], (name) => {
      const value = computed.getPropertyValue(name);

      return derived.test(name) ||
        (followsText.test(name) && value === computed.color)
        ? []
        : [[name, value]];
    }),
  );
}

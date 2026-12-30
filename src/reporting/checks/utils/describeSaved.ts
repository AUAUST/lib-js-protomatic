import {
  filter,
  flatMap,
  join,
  map,
  some,
  toDeduplicated,
} from "@auaust/toolkit/array";
import { abs } from "@auaust/toolkit/math";
import { entries } from "@auaust/toolkit/object";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import { compareBox } from "#reporting/checks/utils/compareBox.ts";
import { compareText } from "#reporting/checks/utils/compareText.ts";
import type { MeasuredElement } from "#exchange";
import type { CommentedElement } from "#reporting/checks/types";

const longest = 60;

function shorten(value: string): string {
  return value.length > longest ? `${value.slice(0, longest)}…` : value;
}

function writeStyle(
  property: string,
  styles: Readonly<Record<string, string>>,
): string | null {
  const values = filter(entries(styles), ([name]) => {
    return styles[property] === undefined
      ? startsWith(name, `${property}-`)
      : name === property;
  });

  const [first] = values;

  if (!first) {
    return null;
  }

  return some(values, ([, value]) => value !== first[1])
    ? join(
        map(values, ([name, value]) => `${name} ${shorten(value)}`),
        ", ",
      )
    : `${property} ${shorten(first[1])}`;
}

/**
 * The text an element has now, cut where its comment cut the one it saved.
 */
function cutAlike(saved: string, is: string): string {
  const kept = saved.length - 1;

  return endsWith(saved, "…") && is.length > kept
    ? `${is.slice(0, kept)}…`
    : is;
}

/**
 * Leaves out what a scroll kept in whole pixels alone may explain.
 */
function settleBox(
  saved: MeasuredElement["box"],
  is: MeasuredElement["box"],
): MeasuredElement["box"] {
  return {
    ...saved,
    x: abs(saved.x - is.x) < 1 ? is.x : saved.x,
    y: abs(saved.y - is.y) < 1 ? is.y : saved.y,
  };
}

/**
 * Tells an element no page measured before from what its comment saved, its styles
 * as they now are: those of `edited` properties, then those its rules declared.
 */
export function describeSaved(
  saved: CommentedElement,
  { element: is, width }: { element: MeasuredElement; width: number },
  edited: readonly string[],
  listed: number,
): string {
  const isAlike = saved.window === width;

  const changes = [
    ...(saved.text === null
      ? []
      : compareText(saved.text, cutAlike(saved.text, is.text))),
    ...(saved.box && isAlike
      ? compareBox(settleBox(saved.box, is.box), is.box)
      : []),
  ];

  const { x, y, width: wide, height } = is.box;

  const styles = flatMap(
    toDeduplicated([...edited, ...saved.properties]),
    (property) => {
      return writeStyle(property, is.styles) ?? [];
    },
  );

  const now = [
    ...(saved.box && isAlike ? [] : [`size ${wide}×${height}`, `at ${x},${y}`]),
    ...styles.slice(0, listed),
  ];

  const same = saved.box && isAlike
    ? "same text, size and place"
    : "no change known";

  return `since the comment, ${join(changes, "; ") || same}${now.length > 0 ? `; now ${join(now, ", ")}` : ""}`;
}

import { filter, flatMap, join, map, toSorted } from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { round, sum } from "@auaust/toolkit/math";

import { isShown } from "#page/reading/elements";
import { jobOf } from "#page/reading/measures/utils/jobOf.ts";
import { labelOf } from "#page/reading/measures/utils/labelOf.ts";
import type { AlikeElements } from "#notes";

const compared = [
  "font-size",
  "padding",
  "gap",
  "margin-top",
  "margin-bottom",
  "color",
  "background-color",
] as const;

/**
 * Those whose height is chosen, not that of a text of any length.
 */
const controls = "button, input, select, [role=button]";

const listed = 3;

function readLook(element: Element): ReadonlyMap<string, string> {
  const styles = getComputedStyle(element);

  const { height } = element.getBoundingClientRect();

  return new Map([
    ...map(compared, (name) => {
      return [name, styles.getPropertyValue(name)] as const;
    }),
    ...(element.matches(controls)
      ? [["height", `${round(height)}px`] as const]
      : []),
  ]);
}

/**
 * The elements of these roots doing the job of another with another size,
 * spacing or color.
 */
export function readAlike(
  element: Element,
  roots: readonly ParentNode[],
): AlikeElements | null {
  const job = jobOf(element);

  if (job === null) {
    return null;
  }

  const own = readLook(element);

  const others = filter(
    flatMap(roots, (root) => {
      return [...root.querySelectorAll(job.selector)];
    }),
    (other) => {
      return other !== element && job.isDoneBy(other) && isShown(other);
    },
  );

  const varied = flatMap(others, (other) => {
    const gaps = flatMap([...readLook(other)], ([name, value]) => {
      const commented = own.get(name) ?? value;

      return value === commented
        ? []
        : [
            {
              name,
              value,
              commented,
            },
          ];
    });

    return gaps.length > 0 ? [{ label: labelOf(other), gaps }] : [];
  });

  const looks = toSorted(
    map(
      [
        ...groupByToMap(varied, ({ gaps }) => {
          return join(
            map(gaps, ({ name, value }) => `${name}: ${value}`),
            "; ",
          );
        }).values(),
      ],
      ([{ label, gaps }, ...same]) => {
        return {
          label,
          gaps,
          count: same.length + 1,
        };
      },
    ),
    (one, other) => other.count - one.count,
  );

  return {
    job: job.name,
    looks: looks.slice(0, listed),
    rest: sum(...map(looks.slice(listed), ({ count }) => count)),
  };
}

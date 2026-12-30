import { every, filter, find, flatMap } from "@auaust/toolkit/array";

import { readAround } from "#page/reading/elements/operations/readAround.ts";
import { readHeading } from "#page/reading/elements/operations/readHeading.ts";
import { readText } from "#page/reading/elements/operations/readText.ts";
import { listRoots } from "#page/reading/elements/utils/listRoots.ts";
import { queryPath } from "#page/reading/elements/utils/queryPath.ts";
import { readCustomElement } from "#page/reading/elements/utils/readCustomElement.ts";
import type { ElementRecord } from "#notes";

function hasSameText(element: Element, { tag, text }: ElementRecord): boolean {
  return element.localName === tag && readText(element) === text;
}

function hasSameAround(element: Element, record: ElementRecord): boolean {
  return readAround(element, record.text) === record.around;
}

function hasSameContext(element: Element, record: ElementRecord): boolean {
  return (
    element.localName === record.tag &&
    readCustomElement(element) === record.customElement &&
    readHeading(element) === record.heading
  );
}

/**
 * Finds a described element in the page as it stands, `known` being where it
 * was last found. One that only its position tells from others alike is not
 * found, rather than mistaken. Only those `isOffered` tells are looked at, in
 * the `roots` of the page.
 */
export function findElement(
  record: ElementRecord,
  known: Element | null = null,
  isOffered: (element: Element) => boolean = () => true,
  roots: () => readonly ParentNode[] = listRoots,
): Element | null {
  if (record.path === "" || record.tag === "") {
    return null;
  }

  const placed = filter(
    filter(
      [known?.isConnected ? known : null, queryPath(record.path)],
      (element) => {
        return element !== null;
      },
    ),
    isOffered,
  );

  const same = find(placed, (element) => {
    return hasSameText(element, record) && hasSameAround(element, record);
  });

  if (same) {
    return same;
  }

  const alike = filter(
    flatMap(roots(), (root) => {
      return [...root.querySelectorAll(record.tag)];
    }),
    (element) => {
      return isOffered(element) && hasSameText(element, record);
    },
  );

  const moved = find(alike, (element) => hasSameAround(element, record));

  if (moved) {
    return moved;
  }

  return (
    find(placed, (element) => {
      const isDistinct = every(alike, (candidate) => candidate === element);

      return (
        (element === known || isDistinct) && hasSameContext(element, record)
      );
    }) ?? null
  );
}

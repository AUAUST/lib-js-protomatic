import type { ElementRecord } from "../../../contract/notes/index.ts";
import { queryPath } from "../utils/queryPath.ts";
import { readAround } from "../utils/readAround.ts";
import { readCustomElement } from "../utils/readCustomElement.ts";
import { readHeading } from "../utils/readHeading.ts";
import { readText } from "../utils/readText.ts";
import { shadowRootsIn } from "../utils/shadowRootsIn.ts";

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
 * found, rather than mistaken.
 */
export function findElement(
  record: ElementRecord,
  known: Element | null = null,
): Element | null {
  if (record.path === "" || record.tag === "") {
    return null;
  }

  const placed = [
    known?.isConnected ? known : null,
    queryPath(record.path),
  ].filter((element) => element !== null);

  const same = placed.find((element) => {
    return hasSameText(element, record) && hasSameAround(element, record);
  });

  if (same) {
    return same;
  }

  const alike = [document, ...shadowRootsIn(document)]
    .flatMap((root) => [...root.querySelectorAll(record.tag)])
    .filter((element) => hasSameText(element, record));

  const moved = alike.find((element) => hasSameAround(element, record));

  if (moved) {
    return moved;
  }

  return (
    placed.find((element) => {
      const isDistinct = alike.every((candidate) => candidate === element);

      return (
        (element === known || isDistinct) && hasSameContext(element, record)
      );
    }) ?? null
  );
}

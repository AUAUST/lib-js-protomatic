import { filter, map, some } from "@auaust/toolkit/array";

import { readNamedVariant, readVariant } from "#page/authoring/visits";
import { findElement } from "#page/reading/elements";
import type { PageComment } from "#page/authoring/client";
import type { Tracker } from "#page/authoring/tracking/apis";
import type { Standing } from "#page/authoring/tracking/types";

function isShowing(variant: string | null): boolean {
  return (
    variant === null ||
    (globalThis.protomatic?.variants ?? []).length === 0 ||
    readVariant()?.name === variant
  );
}

/**
 * A container naming its variant holds the comments of that one alone.
 */
function isIn(element: Element, variant: string | null): boolean {
  const named = readNamedVariant(element);

  return named === null
    ? isShowing(variant)
    : variant === null || variant === named;
}

export function createTracker(): Tracker {
  const elements = new Map<string, Element>();

  let here: readonly PageComment[] = [];

  function elementOf(id: string): Element | null {
    return elements.get(id) ?? null;
  }

  function standingOf({ id, page, variant }: PageComment): Standing {
    if (page !== location.pathname) {
      return "page";
    }

    if (elements.has(id) || isShowing(variant)) {
      return "here";
    }

    return some(globalThis.protomatic?.variants ?? [], ({ name }) => {
      return name === variant;
    })
      ? "variant"
      : "gone";
  }

  function commentsOn(element: Element): readonly PageComment[] {
    return filter(here, ({ id }) => elements.get(id) === element);
  }

  function refresh(comments: readonly PageComment[]): void {
    here = filter(comments, ({ page }) => page === location.pathname);

    const found = map(here, ({ id, element, variant }) => {
      const found = (
        element &&
        findElement(element, elements.get(id), (each) => {
          return isIn(each, variant);
        })
      );

      return [id, found] as const;
    });

    elements.clear();

    for (const [id, element] of found) {
      if (element) {
        elements.set(id, element);
      }
    }
  }

  return {
    elementOf,
    standingOf,
    commentsOn,
    place: (id, element) => void elements.set(id, element),
    refresh,
  };
}

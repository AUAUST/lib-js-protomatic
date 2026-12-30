import { filter, flatMap, map, some } from "@auaust/toolkit/array";

import {
  listVariants,
  readNamedVariant,
  readVariant,
} from "#page/authoring/visits";
import { variantAttribute } from "#page/authoring/visits/constants";
import { findElement, listRoots } from "#page/reading/elements";
import type { PageComment } from "#page/authoring/client";
import type { Tracker } from "#page/authoring/tracking/apis";
import type { Standing } from "#page/authoring/tracking/types";

function isShowing(variant: string | null): boolean {
  return (
    variant === null ||
    listVariants().length === 0 ||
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

/**
 * What tells which variants the page shows, the containers naming one aside.
 */
function describeShown(): string {
  return JSON.stringify([
    readVariant()?.name,
    map(listVariants(), ({ name }) => {
      return name;
    }),
  ]);
}

/**
 * Reads the page at most once, whichever comments are looked for in it.
 */
function createSearch() {
  let roots: ReturnType<typeof listRoots> | null = null;

  let named: ReadonlySet<string | null> | null = null;

  function readRoots(): ReturnType<typeof listRoots> {
    roots ??= listRoots();

    return roots;
  }

  function isDrawn(variant: string | null): boolean {
    if (isShowing(variant)) {
      return true;
    }

    named ??= new Set(
      flatMap(readRoots(), (root) => {
        return map(
          [...root.querySelectorAll(`[${CSS.escape(variantAttribute)}]`)],
          (each) => {
            return each.getAttribute(variantAttribute);
          },
        );
      }),
    );

    return named.has(variant);
  }

  return {
    find(
      { element, variant }: PageComment,
      known: Element | null,
    ): Element | null {
      return element && isDrawn(variant)
        ? findElement(element, known, (each) => isIn(each, variant), readRoots)
        : null;
    },
  };
}

export function createTracker(): Tracker {
  /**
   * By the id of each comment looked for, `null` when it was not found.
   */
  const elements = new Map<string, Element | null>();

  let shown = "";

  let here: readonly PageComment[] = [];

  function elementOf(id: string): Element | null {
    return elements.get(id) ?? null;
  }

  function standingOf({ id, page, variant }: PageComment): Standing {
    if (page !== location.pathname) {
      return "page";
    }

    if (elementOf(id) || isShowing(variant)) {
      return "here";
    }

    return some(listVariants(), ({ name }) => {
      return name === variant;
    })
      ? "variant"
      : "gone";
  }

  function commentsOn(element: Element): readonly PageComment[] {
    return filter(here, ({ id }) => elements.get(id) === element);
  }

  function refresh(
    comments: readonly PageComment[],
    isPageChanged: boolean,
  ): void {
    here = filter(comments, ({ page }) => page === location.pathname);

    const showing = describeShown();

    const isRenewed = isPageChanged || showing !== shown;

    const search = createSearch();

    const found = map(here, (comment) => {
      const known = elements.get(comment.id);

      const isKnown = known === null || known?.isConnected;

      return [
        comment.id,
        isKnown && !isRenewed ? known : search.find(comment, known ?? null),
      ] as const;
    });

    shown = showing;
    elements.clear();

    for (const [id, element] of found) {
      elements.set(id, element);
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

import { every, flatMap, map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";

import { isShown, queryPath } from "#page/reading/elements";
import { createPassingReader } from "#page/reading/measures/factories/createPassingReader.ts";
import { measureElement } from "#page/reading/measures/operations/measureElement.ts";
import { readReached } from "#page/reading/measures/operations/readReached.ts";
import { settle } from "#page/reading/measures/operations/settle.ts";
import { measureBoxes } from "#page/reading/measures/utils/measureBoxes.ts";
import { readPrivacy } from "#page/reading/privacy";
import type { MeasureRequest, PageMeasure } from "#exchange";
import type { PageErrors, PageMeasurer } from "#page/reading/measures/apis";
import type { CommentedElements } from "#page/reading/measures/types";

/**
 * How long a page may take to show what it showed before, less when an error may
 * keep it from ever doing so.
 */
const patience = { sound: 2500, failing: 700 };

/**
 * Tells with each measure the `errors` its caller has the page listened for.
 */
export function createPageMeasurer(
  { elementOf, recordOf }: CommentedElements,
  errors: PageErrors,
): PageMeasurer {
  function find(id: string): { element: Element; isByPlace: boolean } | null {
    const known = elementOf(id);

    if (known) {
      return isShown(known) ? { element: known, isByPlace: false } : null;
    }

    const record = recordOf(id);

    const placed = record && queryPath(record.path);

    return placed?.localName === record?.tag && placed && isShown(placed)
      ? { element: placed, isByPlace: true }
      : null;
  }

  function read(ids: readonly string[]): PageMeasure {
    const found = map(ids, (id) => {
      return { id, place: find(id) };
    });

    const passing = createPassingReader();

    return {
      ...readReached(readPrivacy().elements),
      window: { width: innerWidth, height: innerHeight },
      elements: fromEntries(
        map(found, ({ id, place }) => {
          return [
            id,
            place && measureElement(place.element, place.isByPlace, passing),
          ];
        }),
      ),
      boxes: measureBoxes(
        new Map(
          flatMap(found, ({ id, place }) => {
            return place ? [[place.element, id]] : [];
          }),
        ),
      ),
      shifting: passing.shifting(),
      errors: errors.all(),
    };
  }

  function measure({
    comments,
    expected,
  }: Omit<MeasureRequest, "id">): Promise<PageMeasure> {
    return settle(
      () => read(comments),
      ({ elements }) => every(expected, (comment) => elements[comment]),
      (reading) => {
        return reading.errors.length > 0 ? patience.failing : patience.sound;
      },
    );
  }

  return { measure };
}

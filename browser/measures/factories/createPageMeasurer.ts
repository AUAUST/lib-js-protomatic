import type { MeasureRequest } from "../../../src/checks/types/MeasureRequest.ts";
import type { PageMeasure } from "../../../src/checks/types/PageMeasure.ts";
import type { ElementRecord } from "../../elements/index.ts";
import { isShown, queryPath } from "../../elements/index.ts";
import { readPrivacy } from "../../privacy/index.ts";
import type { PageMeasurer } from "../apis/PageMeasurer.ts";
import { settle } from "../operations/settle.ts";
import { measureBoxes } from "../utils/measureBoxes.ts";
import { measureElement } from "../utils/measureElement.ts";
import { readReached } from "../utils/readReached.ts";
import { createPageErrors } from "./createPageErrors.ts";
import { createPassingReader } from "./createPassingReader.ts";

/**
 * How long a page may take to show what it showed before, less when an error may
 * keep it from ever doing so.
 */
const patience = { sound: 2500, failing: 700 };

export interface CommentedElements {
  elementOf: (id: string) => Element | null;
  /**
   * How a comment of this page describes its element.
   */
  recordOf: (id: string) => ElementRecord | null;
}

/**
 * Notes the errors of the page from now on, those before being lost.
 */
export function createPageMeasurer({
  elementOf,
  recordOf,
}: CommentedElements): PageMeasurer {
  const errors = createPageErrors();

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
    const found = ids.map((id) => ({ id, place: find(id) }));

    const passing = createPassingReader();

    return {
      ...readReached(readPrivacy().elements),
      window: { width: innerWidth, height: innerHeight },
      elements: Object.fromEntries(
        found.map(({ id, place }) => {
          return [
            id,
            place && measureElement(place.element, place.isByPlace, passing),
          ];
        }),
      ),
      boxes: measureBoxes(
        new Map(
          found.flatMap(({ id, place }) =>
            place ? [[place.element, id]] : [],
          ),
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
      ({ elements }) => expected.every((comment) => elements[comment]),
      (reading) => {
        return reading.errors.length > 0 ? patience.failing : patience.sound;
      },
    );
  }

  return { measure };
}

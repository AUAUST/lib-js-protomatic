import { checkEvents } from "../../../src/checks/constants.ts";
import type { MeasureRequest } from "../../../src/checks/types/MeasureRequest.ts";
import type { PageMeasure } from "../../../src/checks/types/PageMeasure.ts";
import type { ElementRecord } from "../../elements/index.ts";
import { isShown, queryPath } from "../../elements/index.ts";
import { createPageErrors } from "../factories/createPageErrors.ts";
import { createPassingReader } from "../factories/createPassingReader.ts";
import { measureBoxes } from "../utils/measureBoxes.ts";
import { measureElement } from "../utils/measureElement.ts";
import { settle } from "./settle.ts";

/**
 * How long a page may take to show what it showed before, less when an error may
 * keep it from ever doing so.
 */
const patience = { sound: 2500, failing: 700 };

interface CheckedPage {
  elementOf: (id: string) => Element | null;
  /**
   * How a comment of this page describes its element.
   */
  recordOf: (id: string) => ElementRecord | null;
  answer: (request: string, measure: PageMeasure) => Promise<void>;
}

/**
 * Measures the page each time its server asks, and never otherwise.
 */
export function answerChecks({
  elementOf,
  recordOf,
  answer,
}: CheckedPage): void {
  const errors = createPageErrors();

  let isLeaving = false;

  let asked = "";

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

  function measure(ids: readonly string[]): PageMeasure {
    const found = ids.map((id) => ({ id, place: find(id) }));

    const passing = createPassingReader();

    return {
      address: location.href,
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

  async function reply({
    id,
    comments,
    expected,
  }: MeasureRequest): Promise<void> {
    const measured = await settle(
      () => measure(comments),
      ({ elements }) => expected.every((comment) => elements[comment]),
      (reading) => {
        return reading.errors.length > 0 ? patience.failing : patience.sound;
      },
    );

    if (!isLeaving) {
      await answer(id, measured);
    }
  }

  window.addEventListener(checkEvents.leave, () => {
    isLeaving = true;
  });

  window.addEventListener(checkEvents.measure, (event) => {
    if (!(event instanceof CustomEvent) || isLeaving) {
      return;
    }

    const request: MeasureRequest = event.detail;

    if (request.id !== asked) {
      asked = request.id;

      reply(request).catch((error: unknown) => {
        console.error("protomatic: the page was not measured", error);
      });
    }
  });
}

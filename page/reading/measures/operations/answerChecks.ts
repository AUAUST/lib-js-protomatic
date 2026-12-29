import { checkEvents } from "#exchange/constants";
import { createPageErrors } from "#page/reading/measures/factories/createPageErrors.ts";
import { createPageMeasurer } from "#page/reading/measures/factories/createPageMeasurer.ts";
import type { MeasureRequest, PageMeasure } from "#exchange";
import type { CommentedElements } from "#page/reading/measures/types";

interface CheckedPage extends CommentedElements {
  answer(request: string, measure: PageMeasure): Promise<void>;
}

/**
 * Measures the page each time its server asks, and never otherwise.
 */
export function answerChecks({ answer, ...elements }: CheckedPage): void {
  const { measure } = createPageMeasurer(elements, createPageErrors());

  let isLeaving = false;

  let asked = "";

  async function reply(request: MeasureRequest): Promise<void> {
    const measured = await measure(request);

    if (!isLeaving) {
      await answer(request.id, measured);
    }
  }

  globalThis.addEventListener(checkEvents.leave, () => {
    isLeaving = true;
  });

  globalThis.addEventListener(checkEvents.measure, (event) => {
    if (!(event instanceof CustomEvent) || isLeaving) {
      return;
    }

    const request: MeasureRequest = event.detail;

    if (request.id === asked) {
      return;
    }

    asked = request.id;

    reply(request).catch((error: unknown) => {
      console.error("protomatic: the page was not measured", error);
    });
  });
}

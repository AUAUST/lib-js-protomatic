import { checkEvents } from "../../../contract/exchange/constants.ts";
import type {
  MeasureRequest,
  PageMeasure,
} from "../../../contract/exchange/index.ts";
import {
  type CommentedElements,
  createPageMeasurer,
} from "../factories/createPageMeasurer.ts";

interface CheckedPage extends CommentedElements {
  answer: (request: string, measure: PageMeasure) => Promise<void>;
}

/**
 * Measures the page each time its server asks, and never otherwise.
 */
export function answerChecks({ answer, ...elements }: CheckedPage): void {
  const { measure } = createPageMeasurer(elements);

  let isLeaving = false;

  let asked = "";

  async function reply(request: MeasureRequest): Promise<void> {
    const measured = await measure(request);

    if (!isLeaving) {
      await answer(request.id, measured);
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

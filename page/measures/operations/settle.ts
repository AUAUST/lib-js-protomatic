import { some } from "@auaust/toolkit/array";
import { sleep } from "@auaust/toolkit/async";

const interval = 60;

/**
 * Ends the transitions a page out of sight would never run.
 */
function endTransitions(): void {
  for (const animation of document.getAnimations()) {
    if (animation instanceof CSSTransition) {
      animation.finish();
    }
  }
}

function isInTransition(): boolean {
  return some(document.getAnimations(), (animation) => {
    return animation instanceof CSSTransition;
  });
}

/**
 * Reads the page until two readings in a row are the same and complete, or the
 * last one once it takes too long.
 */
export async function settle<Reading>(
  read: () => Reading,
  isComplete: (reading: Reading) => boolean,
  patienceFor: (reading: Reading) => number,
): Promise<Reading> {
  while (document.readyState !== "complete") {
    await sleep(interval);
  }

  const start = performance.now();

  let last = "";

  for (;;) {
    if (document.hidden) {
      endTransitions();
    }

    const reading = read();

    const text = JSON.stringify(reading);

    const isStill = text === last && !isInTransition();

    if (
      (isStill && isComplete(reading)) ||
      performance.now() - start > patienceFor(reading)
    ) {
      return reading;
    }

    last = text;

    await sleep(interval);
  }
}

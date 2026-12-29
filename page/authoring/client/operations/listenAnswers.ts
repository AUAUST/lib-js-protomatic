import { min } from "@auaust/toolkit/math";

import { pathOf } from "#exchange";
import { answeredEvent, routes } from "#exchange/constants";
import { addressIn } from "#page/authoring/client/utils/addressIn.ts";

const shortest = 1000;

const longest = 60_000;

/**
 * Calls `onAnswer` at each answer given, and each time the stream opens, as
 * some may have been given while it was cut. A hidden page leaves it, a browser
 * holding few connections to one server. A stream refused is asked again, a
 * browser doing so only for one cut.
 */
export function listenAnswers(address: string, onAnswer: () => void): void {
  const url = new URL(addressIn(address, pathOf(routes.listen)), location.href);

  let stream: EventSource | null = null;

  let timer = 0;

  let pause = shortest;

  function leave(): void {
    clearTimeout(timer);
    stream?.close();
    stream = null;
  }

  function listen(): void {
    const opened = new EventSource(url);

    opened.addEventListener("open", () => {
      pause = shortest;
      onAnswer();
    });

    opened.addEventListener(answeredEvent, onAnswer);

    opened.addEventListener("error", () => {
      if (opened.readyState !== EventSource.CLOSED) {
        return;
      }

      timer = globalThis.setTimeout(listen, pause);
      pause = min(pause * 2, longest);
    });

    stream = opened;
  }

  function follow(): void {
    leave();

    if (document.visibilityState === "visible") {
      listen();
    }
  }

  document.addEventListener("visibilitychange", follow);
  follow();
}

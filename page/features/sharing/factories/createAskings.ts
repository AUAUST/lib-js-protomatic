import { createId } from "#page/authoring/visits";
import type { Askings } from "#page/features/sharing/apis";
import type { AskEnding } from "#page/features/sharing/types";

const pause = 1000;

/**
 * How many pings in a row a page leaves unanswered before it counts as silent.
 * Counted rather than timed, a browser slowing the timers of a hidden page but
 * not the messages it gets.
 */
const patience = 3;

interface Asking {
  page: string;
  unanswered: number;
  timer: number;
  resolve(ending: AskEnding): void;
}

export function createAskings({
  onAsk,
  onPing,
}: {
  onAsk(page: string, ask: string): void;
  onPing(page: string): void;
}): Askings {
  const askings = new Map<string, Asking>();

  function end(ask: string, ending: AskEnding): void {
    const asking = askings.get(ask);

    clearTimeout(asking?.timer);
    askings.delete(ask);
    asking?.resolve(ending);
  }

  function ping(ask: string, asking: Asking): void {
    if (asking.unanswered === patience) {
      return void end(ask, "silent");
    }

    asking.unanswered += 1;
    onPing(asking.page);
    asking.timer = globalThis.setTimeout(ping, pause, ask, asking);
  }

  function ask(page: string): Promise<AskEnding> {
    return new Promise((resolve) => {
      const id = createId();

      const asking: Asking = {
        page,
        unanswered: 0,
        timer: 0,
        resolve,
      };

      askings.set(id, asking);
      onAsk(page, id);
      ping(id, asking);
    });
  }

  function hear(page: string): void {
    for (const asking of askings.values()) {
      if (asking.page === page) {
        asking.unanswered = 0;
      }
    }
  }

  function leave(ending: AskEnding, page?: string): void {
    for (const [id, asking] of askings) {
      if (page === undefined || asking.page === page) {
        end(id, ending);
      }
    }
  }

  return {
    ask,
    hear,
    end,
    leave,
  };
}

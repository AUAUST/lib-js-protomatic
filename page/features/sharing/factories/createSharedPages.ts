import { filter, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createId } from "#page/authoring/visits";
import { createSharingChannel } from "#page/features/sharing/factories/createSharingChannel.ts";
import { hasSaved } from "#page/features/sharing/utils/hasSaved.ts";
import type { BarOutcome } from "#page/features/bar";
import type { SharedPages } from "#page/features/sharing/apis";
import type {
  Asked,
  PageOffer,
  SharedPagesOptions,
  SharingMessage,
} from "#page/features/sharing/types";

interface Asking {
  page: string;
  end(outcome: BarOutcome | null): void;
}

export function createSharedPages({
  address,
  onChange,
  onForget,
}: SharedPagesOptions): SharedPages {
  const pages = new Map<string, PageOffer>();

  const askings = new Map<string, Asking>();

  const channel = createSharingChannel(address, {
    onOpen: () => void channel.post({ type: "open" }),
    onLeave() {
      channel.post({ type: "close" });
      pages.clear();
    },
    onMessage: hear,
  });

  function acted(): string | null {
    let last: string | null = null;

    for (const [page, { usedAt }] of pages) {
      if (last === null || usedAt > (pages.get(last)?.usedAt ?? 0)) {
        last = page;
      }
    }

    return last;
  }

  // @debt a page that stopped without leaving never answers, keeping a Send waiting until the bar is reloaded
  function ask(page: string, asked: Asked): Promise<BarOutcome | null> {
    return new Promise((resolve) => {
      const id = createId();

      askings.set(id, { page, end: resolve });

      channel.post({
        type: "ask",
        ask: id,
        page,
        asked,
      });
    });
  }

  function askOthers(
    page: string,
    asked: Asked,
  ): Promise<readonly (BarOutcome | null)[]> {
    const others = filter([...pages.keys()], (other) => other !== page);

    return awaitAll(map(others, (other) => ask(other, asked)));
  }

  function end(id: string, outcome: BarOutcome | null): void {
    askings.get(id)?.end(outcome);
    askings.delete(id);
  }

  function take(page: string, offer: PageOffer): void {
    const before = pages.get(page);

    pages.set(page, offer);
    onChange();

    if (before?.mode && !offer.mode) {
      void askOthers(page, { what: "leave" });
    }

    if (before && hasSaved(before, offer)) {
      void askOthers(page, { what: "reread" });
    }
  }

  function forget(page: string): void {
    pages.delete(page);

    for (const [id, asking] of askings) {
      if (asking.page === page) {
        end(id, null);
      }
    }

    onChange();
  }

  function hear(message: SharingMessage): void {
    switch (message.type) {
      case "present":
      case "close": {
        channel.post({ type: "open" });

        break;
      }

      case "offer": {
        take(message.page, message.offer);

        break;
      }

      case "leave": {
        forget(message.page);

        break;
      }

      case "answer": {
        end(message.ask, message.outcome);

        break;
      }

      case "forget": {
        if (message.page === acted()) {
          onForget();
        }

        break;
      }

      default:
    }
  }

  channel.open();

  return {
    all: () => pages,
    acted,
    ask,
    askOthers,
  };
}

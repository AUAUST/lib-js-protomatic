import { createId } from "#page/authoring/visits";
import { createAskings } from "#page/features/sharing/factories/createAskings.ts";
import { createOtherPages } from "#page/features/sharing/factories/createOtherPages.ts";
import { createOwnState } from "#page/features/sharing/factories/createOwnState.ts";
import { createSharingChannel } from "#page/features/sharing/factories/createSharingChannel.ts";
import { askAll } from "#page/features/sharing/operations/askAll.ts";
import { followNews } from "#page/features/sharing/operations/followNews.ts";
import { takeTab } from "#page/features/sharing/operations/takeTab.ts";
import type { OpenPages } from "#page/features/sharing/apis";
import type { PageMember } from "#page/features/sharing/ports";
import type { SharingMessage } from "#page/features/sharing/types";

/**
 * `address` is where the server answers, which its pages have in common.
 */
export function createOpenPages(address: string): OpenPages {
  const id = createId();

  let member: PageMember | null = null;

  const others = createOtherPages(() => member);

  const own = createOwnState(
    () => {
      return member?.held() ?? [];
    },
    (state) => {
      channel.post({ type: "state", state });
    },
  );

  const askings = createAskings({
    onAsk: (page, ask) => {
      return void channel.post({
        type: "ask",
        page,
        ask,
      });
    },
    onPing: (page) => void channel.post({ type: "ping", page }),
  });

  const channel = createSharingChannel(address, id, {
    onOpen() {
      channel.post({ type: "arrive", was: takeTab(id) });
      own.tell();
    },
    onLeave() {
      channel.post({ type: "leave" });

      if (!others.isEmpty()) {
        member?.stopPicking();
      }

      others.clear();
      askings.leave("silent");
    },
    onMessage: hear,
  });

  function refresh(): void {
    if (!others.isEmpty()) {
      own.refresh();
    }
  }

  async function answer(ask: string): Promise<void> {
    const isSaved = (await member?.save()) ?? true;

    channel.post({
      type: "done",
      ask,
      isSaved,
    });
  }

  function forget(page: string): void {
    askings.leave(others.forget(page) ? "left" : "saved", page);
  }

  function welcome(was: string | null): void {
    if (was !== null) {
      forget(was);
    }

    own.tell();

    const text = member?.picked() ?? null;

    if (text !== null) {
      channel.post({ type: "pick", text });
    }
  }

  function hear(from: string, message: SharingMessage): void {
    askings.hear(from);
    others.hear(from);

    switch (message.type) {
      case "arrive": {
        welcome(message.was);

        break;
      }

      case "state": {
        void others.take(from, message.state);

        break;
      }

      case "leave": {
        forget(from);

        break;
      }

      case "silent": {
        others.silence(message.page);

        break;
      }

      case "ask": {
        if (message.page === id) {
          void answer(message.ask);
        }

        break;
      }

      case "ping": {
        if (message.page === id) {
          own.tell();
        }

        break;
      }

      case "done": {
        askings.end(message.ask, message.isSaved ? "saved" : "refused");

        break;
      }

      default: {
        followNews(member, message);
      }
    }
  }

  function silence(page: string): void {
    others.silence(page);
    channel.post({ type: "silent", page });
  }

  return {
    join(joining) {
      member = joining;
      channel.open();
    },
    tell: channel.post,
    tellChange() {
      own.change();
      refresh();
    },
    refresh,
    isAlone: () => others.heard().size === 0,
    held: others.held,
    save: () => askAll(others, askings, silence),
  };
}

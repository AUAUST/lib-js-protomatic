import { createId } from "#page/authoring/visits";
import { createLastUse } from "#page/features/sharing/factories/createLastUse.ts";
import { createSharingChannel } from "#page/features/sharing/factories/createSharingChannel.ts";
import { describePage } from "#page/features/sharing/operations/describePage.ts";
import { runAsked } from "#page/features/sharing/operations/runAsked.ts";
import type { Bar, BarExtension, BarOutcome } from "#page/features/bar";
import type {
  Asked,
  SharedBarOptions,
  SharingMessage,
} from "#page/features/sharing/types";
import type { LayerHost } from "#page/reading/host";

/**
 * The bar of a page, `own`, which hides while one shared by the pages of the
 * server stands for it.
 */
export function createSharedBar(
  host: LayerHost,
  own: Bar,
  { address, onOther }: SharedBarOptions,
): Bar {
  const page = createId();

  const extensions: BarExtension[] = [];

  let isShared = false;

  let isOn = true;

  let isOffering = false;

  let told = "";

  const use = createLastUse(offerSoon);

  const channel = createSharingChannel(address, {
    onOpen: () => void channel.post({ type: "present" }),
    onLeave() {
      if (!isShared) {
        return;
      }

      use.keep();
      channel.post({ type: "leave", page });
      share(false);
    },
    onMessage: hear,
  });

  function offer(): void {
    isOffering = false;

    if (!isShared || !isOn) {
      return;
    }

    const described = describePage(extensions, use.at());

    const telling = JSON.stringify(described);

    if (telling === told) {
      return;
    }

    told = telling;

    channel.post({
      type: "offer",
      page,
      offer: described,
    });
  }

  function offerSoon(): void {
    if (!isShared || isOffering) {
      return;
    }

    isOffering = true;
    queueMicrotask(offer);
  }

  function share(shared: boolean): void {
    isShared = shared;
    told = "";
    own.hide(shared);
    offerSoon();
  }

  async function run(asked: Asked): Promise<BarOutcome | null> {
    if (asked.what !== "act" && asked.what !== "reread") {
      return runAsked(extensions, asked);
    }

    if (asked.what === "act") {
      use.mark();
    }

    onOther();

    return null;
  }

  async function answer(ask: string, asked: Asked): Promise<void> {
    let outcome: BarOutcome | null = null;

    try {
      outcome = await run(asked);
    } finally {
      channel.post({
        type: "answer",
        ask,
        outcome,
      });

      offerSoon();
    }
  }

  function hear(message: SharingMessage): void {
    if (message.type === "open" || message.type === "close") {
      share(message.type === "open");
    } else if (message.type === "ask" && message.page === page) {
      void answer(message.ask, message.asked);
    }
  }

  function forgetOutcome(): void {
    own.forgetOutcome();

    if (isShared) {
      channel.post({ type: "forget", page });
    }
  }

  function refresh(): void {
    own.refresh();
    offerSoon();
  }

  function extend(extension: BarExtension): void {
    extensions.push(extension);
    own.extend(extension);
    offerSoon();
  }

  host.onTurn((on) => {
    isOn = on;
    told = "";

    if (on) {
      offerSoon();
    } else if (isShared) {
      channel.post({ type: "leave", page });
    }
  });

  channel.open();

  return {
    ...own,
    extend,
    refresh,
    forgetOutcome,
  };
}

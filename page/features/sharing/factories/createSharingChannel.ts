import type { SharingChannel } from "#page/features/sharing/apis";
import type { SharingMessage } from "#page/features/sharing/types";

/**
 * Kept closed while the page is, so that a browser may still keep the page to
 * come back to. `page` is the id the others know this page by. `onOpen` is told
 * each time it opens, `onLeave` before it closes.
 */
export function createSharingChannel(
  address: string,
  page: string,
  {
    onOpen,
    onLeave,
    onMessage,
  }: {
    onOpen(): void;
    onLeave(): void;
    onMessage(from: string, message: SharingMessage): void;
  },
): SharingChannel {
  let channel: BroadcastChannel | null = null;

  function post(message: SharingMessage): void {
    channel?.postMessage({ from: page, message });
  }

  function open(): void {
    channel = new BroadcastChannel(`protomatic:pages:${address}`);

    channel.addEventListener(
      "message",
      ({
        data: { from, message },
      }: MessageEvent<{ from: string; message: SharingMessage }>) => {
        onMessage(from, message);
      },
    );

    onOpen();
  }

  window.addEventListener("pagehide", () => {
    onLeave();
    channel?.close();
    channel = null;
  });

  window.addEventListener("pageshow", ({ persisted }) => {
    if (persisted) {
      open();
    }
  });

  return { open, post };
}

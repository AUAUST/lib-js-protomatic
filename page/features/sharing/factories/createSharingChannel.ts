import type { SharingChannel } from "#page/features/sharing/apis";
import type { SharingMessage } from "#page/features/sharing/types";

/**
 * Kept closed while the page is, so that a browser may still keep the page to
 * come back to. `onOpen` is told each time it opens, `onLeave` before it closes.
 */
export function createSharingChannel(
  address: string,
  {
    onOpen,
    onLeave,
    onMessage,
  }: {
    onOpen(): void;
    onLeave(): void;
    onMessage(message: SharingMessage): void;
  },
): SharingChannel {
  let channel: BroadcastChannel | null = null;

  function post(message: SharingMessage): void {
    channel?.postMessage(message);
  }

  function open(): void {
    channel = new BroadcastChannel(`protomatic:bar:${address}`);

    channel.addEventListener(
      "message",
      ({ data }: MessageEvent<SharingMessage>) => void onMessage(data),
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

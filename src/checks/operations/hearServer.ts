import type { ViteDevServer } from "vite";

import { isPlainObject, isString } from "@auaust/toolkit";

interface Hearing {
  onError(error: unknown): void;
  /**
   * `path` is the one changed, when the server names one.
   */
  onReload(path: string | undefined): void;
}

/**
 * Hears what a server is about to tell its pages, letting it go on.
 */
export function hearServer(
  { environments: { client } }: ViteDevServer,
  { onError, onReload }: Hearing,
): void {
  const { hot } = client;

  const send: (...message: readonly unknown[]) => void = hot.send.bind(hot);

  hot.send = (...message: readonly unknown[]) => {
    const [payload] = message;

    if (isPlainObject(payload) && payload.type === "error") {
      onError(payload.err);
    }

    if (isPlainObject(payload) && payload.type === "full-reload") {
      onReload(isString(payload.path) ? payload.path : undefined);
    }

    send(...message);
  };
}

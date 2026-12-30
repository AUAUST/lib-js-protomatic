import type { Connect } from "vite";

import { toPromise } from "@auaust/toolkit/async";

/**
 * Answers an address with a text read anew each time.
 */
export function serveText(
  middlewares: Connect.Server,
  address: string,
  type: "html" | "javascript",
  read: () => string | Promise<string>,
): void {
  middlewares.use(address, (_, response, next) => {
    toPromise(read()).then((text) => {
      response.setHeader("Cache-Control", "no-store");
      response.setHeader("Content-Type", `text/${type}; charset=utf-8`);
      response.end(text);
    }, next);
  });
}

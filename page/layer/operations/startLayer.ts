import { remarksAddress } from "#exchange/constants";
import {
  addressIn,
  createCommentClient,
  listenAnswers,
} from "#page/authoring/client";
import { createBrowserKeeping } from "#page/authoring/keeping";
import { createOpenPages } from "#page/features/sharing";
import { composeLayer } from "#page/layer/operations/composeLayer.ts";

export function startLayer(address: string): void {
  const reread = composeLayer({
    client: createCommentClient(address),
    address,
    keeping: createBrowserKeeping(),
    pages: createOpenPages(address),
    remarksAddress: addressIn(address, remarksAddress),
  });

  window.addEventListener("focus", reread);
  listenAnswers(address, reread);
}

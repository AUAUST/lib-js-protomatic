import { createHeldClient } from "#page/authoring/client";
import { createPageKeeping } from "#page/authoring/keeping";
import { createLonePage } from "#page/features/sharing";
import { composeLayer } from "#page/layer/operations/composeLayer.ts";

/**
 * Lays the layer over the page for an agent to try: what is written reaches
 * neither the server, nor the browser's storage, nor the other pages.
 */
export function startTrying(address: string): void {
  composeLayer({
    client: createHeldClient(),
    address,
    keeping: createPageKeeping(),
    pages: createLonePage(),
    remarksAddress: null,
  });
}

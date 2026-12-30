import { createPagesBar } from "#page/features/sharing";
import { createHost } from "#page/reading/host";

/**
 * Starts the bar alone, for the pages whose layer is given the same address.
 */
export function startBar(address: string): void {
  createPagesBar(createHost(), address);
}

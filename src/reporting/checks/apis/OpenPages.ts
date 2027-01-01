import type { WebSocketClient } from "vite";

import type { Reloading } from "#reporting/checks/types";

/**
 * Knows the pages a server has open, and which of them an edit left stale.
 */
export interface OpenPages {
  /**
   * Notes that the pages open now are to reload, those `path` does not concern
   * aside: none is ready before it has, however late it is told to.
   */
  expectReload(path: string | undefined): void;
  /**
   * Notes that the pages open now may be stale, the server telling them
   * nothing of an edit.
   */
  suspect(): void;
  /**
   * Lets the pages that did not reload when asked be asked again.
   */
  pardon(): void;
  /**
   * Asks the stale pages to reload, once each, one the server told to only
   * when that is late.
   */
  renew(): void;
  /**
   * Has every page open now reload, and waits for them to be back.
   */
  reload(): Promise<Reloading>;
  /**
   * Those not waiting to reload.
   */
  listReady(): readonly WebSocketClient[];
  /**
   * Whether a page open now still has to reload, however late.
   */
  isBehind(): boolean;
  /**
   * Whether a page may still be back from a reload in time.
   */
  isReloading(): boolean;
  /**
   * Whether no page is open, nor about to be.
   */
  isAbsent(): boolean;
}

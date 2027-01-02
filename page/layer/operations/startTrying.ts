import { createBar } from "#page/features/bar";
import { createPageControls } from "#page/features/controls";
import { createTrying } from "#page/features/trying";
import { putLook } from "#page/interface/look";
import { createPageMovables } from "#page/interface/placing";
import { offerRest } from "#page/layer/operations/offerRest.ts";
import { watchPage } from "#page/reading/elements";
import { createHost } from "#page/reading/host";

/**
 * Lays over the page what it declares to be tried by, without comments: nothing
 * here knows the server or the other pages.
 */
export function startTrying(): void {
  const host = createHost();

  putLook(host.root);

  const pageMovables = createPageMovables();

  const bar = createBar(host);

  const trying = createTrying(host, bar);

  const pageControls = createPageControls(bar);

  offerRest(bar, host);
  host.onTurn(pageControls.take);

  watchPage(() => {
    pageMovables.refresh();
    trying.refresh();
    pageControls.refresh();
  }, host.follow);

  pageMovables.refresh();
}

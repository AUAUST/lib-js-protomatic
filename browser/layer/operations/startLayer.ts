import { createBar } from "../../bar/index.ts";
import { addressIn } from "../../client/index.ts";
import { createCommenting } from "../../commenting/index.ts";
import { createPageControls } from "../../controls/index.ts";
import { watchPage } from "../../elements/index.ts";
import { createHost } from "../../host/index.ts";
import { createPageMovables } from "../../placing/index.ts";
import { createRemarks } from "../../remarks/index.ts";
import { createWriting } from "../../writing/index.ts";

export function startLayer(
  address: string,
  privateStorage: readonly string[],
): void {
  const host = createHost();

  const pageMovables = createPageMovables();

  const bar = createBar(host);

  const writing = createWriting(host);

  const commenting = createCommenting(host, {
    bar,
    writing,
    address,
    privateStorage,
  });

  const remarks = createRemarks(host, {
    bar,
    writing,
    address: addressIn(address, "tool/"),
    readLayer: commenting.readLayer,
    makeRoom: commenting.makeRoom,
  });

  const pageControls = createPageControls(bar);

  watchPage(() => {
    pageMovables.refresh();
    pageControls.refresh();
    commenting.refresh();
    remarks.refresh();
  });

  pageMovables.refresh();
}

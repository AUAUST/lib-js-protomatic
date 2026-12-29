import { remarksAddress } from "../../../contract/exchange/constants.ts";
import { createBar } from "../../bar/index.ts";
import { addressIn } from "../../client/index.ts";
import { createCommenting } from "../../commenting/index.ts";
import { createPageControls } from "../../controls/index.ts";
import { watchPage } from "../../elements/index.ts";
import { createHost } from "../../host/index.ts";
import { createPageMovables } from "../../placing/index.ts";
import { createRemarks } from "../../remarks/index.ts";
import { createWriting } from "../../writing/index.ts";

export function startLayer(address: string): void {
  const host = createHost();

  const pageMovables = createPageMovables();

  const bar = createBar(host);

  const writing = createWriting(host);

  const commenting = createCommenting(host, {
    bar,
    writing,
    address,
  });

  const pageControls = createPageControls(bar);

  const remarks = createRemarks(host, {
    bar,
    writing,
    address: addressIn(address, remarksAddress),
    readLayer: commenting.readLayer,
    makeRoom: commenting.makeRoom,
  });

  bar.extend({
    actions: () => [
      {
        id: "off",
        text: "Turn off",
        title: "Hides Protomatic until Alt+Space or a reload",
        run: host.turnOff,
      },
    ],
  });

  host.onTurn((isOn) => {
    pageControls.take(isOn);

    if (!isOn) {
      commenting.makeRoom();
      writing.close();
    }
  });

  watchPage(() => {
    pageMovables.refresh();
    pageControls.refresh();
    commenting.refresh();
    remarks.refresh();
  });

  pageMovables.refresh();
}

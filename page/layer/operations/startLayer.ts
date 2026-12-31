import { remarksAddress } from "#exchange/constants";
import { addressIn, listenAnswers } from "#page/authoring/client";
import { createWriting } from "#page/authoring/writing";
import { createBar } from "#page/features/bar";
import { createCommenting } from "#page/features/commenting";
import { createPageControls } from "#page/features/controls";
import { createRemarks } from "#page/features/remarks";
import { createOpenPages } from "#page/features/sharing";
import { createTrying } from "#page/features/trying";
import { createPageMovables } from "#page/interface/placing";
import { watchPage } from "#page/reading/elements";
import { createHost } from "#page/reading/host";

export function startLayer(address: string): void {
  const host = createHost();

  const pageMovables = createPageMovables();

  const pages = createOpenPages(address);

  const bar = createBar(host, {
    onOpen: () => void pages.tell({ type: "call" }),
  });

  const writing = createWriting(host, (id) => {
    pages.tell({ type: "open", id });
  });

  const commenting = createCommenting(host, {
    bar,
    writing,
    pages,
    address,
    showVariant: (name) => trying.showVariant(name),
  });

  const trying = createTrying(
    host,
    bar,
    commenting.verdicts,
    commenting.refresh,
  );

  const pageControls = createPageControls(bar);

  const remarks = createRemarks(host, {
    bar,
    writing,
    address: addressIn(address, remarksAddress),
    readLayer: commenting.readLayer,
    makeRoom: commenting.makeRoom,
  });

  bar.extend({
    actions: () => {
      return [
        ...bar.restActions(),
        {
          id: "off",
          text: "Turn off",
          title: "Hides Protomatic until Alt+Space or a reload",
          run: host.turnOff,
        },
      ];
    },
  });

  host.onTurn((isOn) => {
    pageControls.take(isOn);

    if (isOn) {
      return;
    }

    commenting.makeRoom();
    writing.close();
  });

  watchPage(() => {
    pageMovables.refresh();
    trying.refresh();
    pageControls.refresh();
    commenting.refresh();
    remarks.refresh();
  });

  function reread(): void {
    commenting.reread();
    remarks.reread();
  }

  window.addEventListener("focus", reread);
  listenAnswers(address, reread);

  pageMovables.refresh();
}

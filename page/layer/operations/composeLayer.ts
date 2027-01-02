import { createWriting } from "#page/authoring/writing";
import { createBar } from "#page/features/bar";
import { createCommenting } from "#page/features/commenting";
import { createPageControls } from "#page/features/controls";
import { createRemarks } from "#page/features/remarks";
import { createTrying } from "#page/features/trying";
import { putLook } from "#page/interface/look";
import { createPageMovables } from "#page/interface/placing";
import { offerRest } from "#page/layer/operations/offerRest.ts";
import { watchPage } from "#page/reading/elements";
import { createHost } from "#page/reading/host";
import type { CommentClient } from "#page/authoring/client";
import type { Keeping } from "#page/authoring/keeping";
import type { OpenPages } from "#page/features/sharing";

interface LayerParts {
  /**
   * What the comments on the design are kept by.
   */
  client: CommentClient;
  /**
   * Where the server answers, which tells its comments from others.
   */
  address: string;
  keeping: Keeping;
  pages: OpenPages;
  /**
   * Where the server takes what is said of Protomatic itself, `null` when nothing
   * is offered to say of it.
   */
  remarksAddress: string | null;
}

/**
 * Lays the whole layer over the page, returning what reads again what
 * the server has.
 */
export function composeLayer({
  client,
  address,
  keeping,
  pages,
  remarksAddress,
}: LayerParts): () => void {
  const host = createHost();

  putLook(host.root);

  const pageMovables = createPageMovables();

  const bar = createBar(host, {
    onOpen: () => void pages.tell({ type: "call" }),
  });

  const writing = createWriting(host, keeping.tab, (id) => {
    pages.tell({ type: "open", id });
  });

  const commenting = createCommenting(host, {
    bar,
    writing,
    pages,
    client,
    address,
    keeping,
    showVariant: (name) => trying.showVariant(name),
  });

  const trying = createTrying(host, bar, {
    verdicts: commenting.verdicts,
    onVariant: commenting.refresh,
  });

  const pageControls = createPageControls(bar);

  const remarks = remarksAddress === null
    ? null
    : createRemarks(host, {
        bar,
        writing,
        address: remarksAddress,
        keeping,
        readLayer: commenting.readLayer,
        makeRoom: commenting.makeRoom,
      });

  offerRest(bar, host);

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
    remarks?.refresh();
  }, host.follow);

  pageMovables.refresh();

  return () => {
    commenting.reread();
    remarks?.reread();
  };
}

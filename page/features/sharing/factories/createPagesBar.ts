import { filter, find, map } from "@auaust/toolkit/array";

import {
  createBar,
  type Bar,
  type BarAction,
  type BarMode,
  type BarOutcome,
} from "#page/features/bar";
import { createSharedPages } from "#page/features/sharing/factories/createSharedPages.ts";
import { listPages } from "#page/features/sharing/utils/listPages.ts";
import { restoreAction } from "#page/features/sharing/utils/restoreAction.ts";
import type {
  Asked,
  OfferedAction,
  PageOffer,
} from "#page/features/sharing/types";
import type { LayerHost } from "#page/reading/host";

/**
 * The bar alone in its page, standing for those of every page of the
 * server at `address`.
 */
export function createPagesBar(host: LayerHost, address: string): Bar {
  const bar = createBar(host, { isKeptOpen: true });

  const pages = createSharedPages({
    address,
    onChange: bar.refresh,
    onForget: bar.forgetOutcome,
  });

  // @provisional the page used last, or chosen since, spares a press: a design round decides whether its author always knows which one it is
  function readActed(): { page: string; offer: PageOffer } | null {
    const page = pages.acted();

    const offer = page === null ? undefined : pages.all().get(page);

    return page !== null && offer ? { page, offer } : null;
  }

  function leaveAll(): void {
    for (const [page, { mode }] of pages.all()) {
      if (mode) {
        void pages.ask(page, { what: "leave" });
      }
    }
  }

  /**
   * Runs in one page what acts for all, once the others handed over
   * what they hold.
   */
  async function runForAll(
    page: string,
    path: readonly string[],
  ): Promise<BarOutcome | null> {
    const refusals = await pages.askOthers(page, { what: "gather", path });

    return (
      find(refusals, (refusal) => refusal !== null) ??
      pages.ask(page, { what: "run", path })
    );
  }

  /**
   * What acts for all is offered as the first page able to run it does, the one
   * acted on before the others.
   */
  function toAction(page: string, offered: OfferedAction): BarAction {
    const { id, isForEach, isGathered, isDisabled } = offered;

    function ask(asked: Asked): Promise<BarOutcome | null> {
      return pages.ask(page, asked);
    }

    if (isForEach) {
      return restoreAction(offered, (asked) => {
        void pages.askOthers(page, asked);

        return ask(asked);
      });
    }

    if (isGathered === undefined) {
      return restoreAction(offered, ask);
    }

    if (isDisabled) {
      for (const [other, { actions }] of pages.all()) {
        const able = find(actions, (action) => action.id === id);

        if (able && !able.isDisabled) {
          return restoreAction(able, () => runForAll(other, [id]));
        }
      }
    }

    return restoreAction(offered, () => runForAll(page, [id]));
  }

  function listModeActions(
    page: string,
    { mode }: PageOffer,
  ): readonly BarAction[] {
    return mode
      ? [
          ...map(mode.actions, (action) => {
            return {
              ...restoreAction(action, () => {
                return pages.ask(page, { what: "mode", path: [action.id] });
              }),
              isPrimary: true,
            };
          }),
          {
            id: "leave",
            text: "Cancel",
            isPrimary: true,
            run: leaveAll,
          },
        ]
      : [];
  }

  function listActions(): readonly BarAction[] {
    const acted = readActed();

    if (!acted) {
      return [
        {
          id: "page",
          text: "No page open",
          isPrimary: true,
          isDisabled: true,
        },
      ];
    }

    const { page, offer } = acted;

    const offered = map(offer.actions, (action) => toAction(page, action));

    return [
      {
        id: "page",
        text: offer.name,
        title: "The page this bar acts on",
        isPrimary: true,
        actions: () => listPages(pages),
      },
      ...listModeActions(page, offer),
      ...(offer.mode
        ? filter(offered, ({ isPrimary }) => !isPrimary)
        : offered),
    ];
  }

  function readMode(): BarMode | null {
    const mode = readActed()?.offer.mode;

    return mode
      ? {
          title: mode.title,
          actions: [],
          leave: leaveAll,
        }
      : null;
  }

  bar.extend({
    status: () => {
      return readActed()?.offer.status ?? null;
    },
    actions: listActions,
    mode: readMode,
  });

  return bar;
}

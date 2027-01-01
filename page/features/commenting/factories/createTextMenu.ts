import { map } from "@auaust/toolkit/array";

import { commentName, confidentTag } from "#notes/constants";
import { listReactionEntries } from "#page/authoring/reactions";
import { listTagEntries } from "#page/authoring/tags";
import { createMenu } from "#page/interface/menus";
import { createOutline } from "#page/interface/outline";
import { centerOf } from "#page/reading/elements";
import type { Tag } from "#notes";
import type { TextMenu } from "#page/features/commenting/apis";
import type { TextMenuOptions } from "#page/features/commenting/types";
import type { LayerHost } from "#page/reading/host";

export function createTextMenu(
  host: LayerHost,
  { elementOf, entriesOf, listTags, text, onChoose }: TextMenuOptions,
): TextMenu {
  const outline = createOutline(host.root);

  let opened: string | null = null;

  const menu = createMenu(host, {
    onClose: () => void choose(confidentTag),
  });

  function choose(tag: Tag): void {
    const id = opened;

    if (id === null) {
      return;
    }

    opened = null;

    const words = text();

    if (onChoose(id, tag)) {
      outline.confirm(elementOf(id), words);
    } else {
      outline.show(null);
    }

    menu.close();
  }

  return {
    open(id, element, at) {
      menu.open(
        () => {
          const known = listTags();

          return [
            ...listTagEntries({
              under: [commentName],
              known,
              toEntry: (name) => {
                return {
                  id: name,
                  text: name,
                  run: () => void choose([commentName, name]),
                };
              },
              onName: (name) => void choose([commentName, name]),
            }),
            ...listReactionEntries({
              chosen: map(entriesOf(id), ({ tag }) => tag),
              known,
              onChoose: choose,
            }),
          ];
        },
        { under: at ?? centerOf(element) },
      );

      opened = id;
      outline.show(element, text());
    },
    confirm(element) {
      if (text() !== "") {
        outline.confirm(element, text());
      }
    },
    close: menu.close,
    refresh() {
      if (opened === null) {
        return;
      }

      menu.refresh();
      outline.show(elementOf(opened), text());
    },
  };
}

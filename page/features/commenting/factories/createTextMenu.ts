import { commentName, textNames } from "#notes/constants";
import { listReactionEntries } from "#page/authoring/reactions";
import { listTagEntries } from "#page/authoring/tags";
import { createMenu } from "#page/interface/menus";
import { createOutline } from "#page/interface/outline";
import { centerOf } from "#page/reading/elements";
import type { Reaction } from "#page/authoring/client";
import type { TextMenu } from "#page/features/commenting/apis";
import type { TextMenuOptions } from "#page/features/commenting/types";
import type { LayerHost } from "#page/reading/host";

export function createTextMenu(
  host: LayerHost,
  { elementOf, reactionsOf, listTags, text, onChoose }: TextMenuOptions,
): TextMenu {
  const outline = createOutline(host.root);

  let opened: string | null = null;

  const menu = createMenu(host, {
    onClose: () => void choose(textNames.confident),
  });

  function choose(place: string | Reaction): void {
    const id = opened;

    if (id === null) {
      return;
    }

    opened = null;

    const words = text();

    if (onChoose(id, place)) {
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
                  run: () => void choose(name),
                };
              },
              onName: choose,
            }),
            ...listReactionEntries({
              chosen: reactionsOf(id),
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

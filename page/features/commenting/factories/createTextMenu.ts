import { commentName, textNames } from "#notes/constants";
import { listTagEntries } from "#page/authoring/tags";
import { createMenu } from "#page/interface/menus";
import { createOutline } from "#page/interface/outline";
import { centerOf } from "#page/reading/elements";
import type { TextMenu } from "#page/features/commenting/apis";
import type { TextMenuOptions } from "#page/features/commenting/types";
import type { LayerHost } from "#page/reading/host";

export function createTextMenu(
  host: LayerHost,
  { elementOf, listTags, onChoose }: TextMenuOptions,
): TextMenu {
  const outline = createOutline(host.root);

  let opened: string | null = null;

  const menu = createMenu(host, {
    onClose: () => void choose(textNames.confident),
  });

  function choose(name: string): void {
    const id = opened;

    if (id === null) {
      return;
    }

    opened = null;
    outline.show(null);
    onChoose(id, name);
    menu.close();
  }

  return {
    open(id, element, at) {
      menu.open(
        () => {
          return listTagEntries({
            under: [commentName],
            known: listTags(),
            toEntry: (name) => {
              return {
                id: name,
                text: name,
                run: () => void choose(name),
              };
            },
            onName: choose,
          });
        },
        { under: at ?? centerOf(element) },
      );

      opened = id;
      outline.show(element);
    },
    close: menu.close,
    refresh() {
      if (opened === null) {
        return;
      }

      menu.refresh();
      outline.show(elementOf(opened));
    },
  };
}

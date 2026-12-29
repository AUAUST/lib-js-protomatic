import { filter, includes, some } from "@auaust/toolkit/array";

import { commentName } from "#notes/constants";
import {
  isAround,
  listReactionEntries,
  writeReactionName,
} from "#page/authoring/reactions";
import { listTagEntries } from "#page/authoring/tags";
import { nameField } from "#page/authoring/texts";
import { createMenu, type MenuEntry } from "#page/interface/menus";
import { createOutline } from "#page/interface/outline";
import { boundsOf } from "#page/reading/elements";
import type { Reaction } from "#page/authoring/client";
import type { ElementMenu } from "#page/features/commenting/apis";
import type { ElementMenuOptions } from "#page/features/commenting/types";
import type { Point } from "#page/interface/placing";
import type { LayerHost } from "#page/reading/host";

function centerOf(element: Element): Point {
  const { left, top, width, height } = boundsOf(element);

  return { x: left + width / 2, y: top + height / 2 };
}

export function createElementMenu(
  host: LayerHost,
  {
    elementOf,
    reactionsOf,
    listTags,
    onReact,
    onOpen,
    onClose,
  }: ElementMenuOptions,
): ElementMenu {
  const outline = createOutline(host.root);

  /**
   * The names of the reactions added since it opened, which a deeper one replaces.
   */
  let added: readonly string[] = [];

  let opened: string | null = null;

  const menu = createMenu(host, {
    onClose() {
      opened = null;
      outline.show(null);
      onClose();
    },
  });

  function write(id: string, field?: string): void {
    onOpen(id, field);
    menu.close();
  }

  function react(id: string, reaction: Reaction): void {
    const name = writeReactionName(reaction);

    const reactions = reactionsOf(id);

    if (some(reactions, (other) => writeReactionName(other) === name)) {
      return;
    }

    const kept = filter(reactions, (other) => {
      return !(
        includes(added, writeReactionName(other)) && isAround(other, reaction)
      );
    });

    added = [...added, name];
    onReact(id, [...kept, reaction]);
  }

  function listEntries(id: string): readonly MenuEntry[] {
    const known = listTags();

    return [
      {
        id: "comment",
        text: commentName,
        run: () => void write(id),
        entries: () => {
          return listTagEntries({
            under: [commentName],
            known,
            toEntry: (name) => {
              return {
                id: name,
                text: name,
                run: () => void write(id, nameField(name)),
              };
            },
            onName: (name) => void write(id, nameField(name)),
          });
        },
      },
      ...listReactionEntries({
        chosen: reactionsOf(id),
        known,
        onChoose: (reaction) => void react(id, reaction),
        onWrite(reaction) {
          react(id, reaction);
          write(id, writeReactionName(reaction));
        },
      }),
    ];
  }

  function open(id: string, element: Element, at: Point | null): void {
    added = [];
    menu.open(() => listEntries(id), { under: at ?? centerOf(element) });
    opened = id;
    outline.show(element);
  }

  function refresh(): void {
    if (opened === null) {
      return;
    }

    menu.refresh();
    outline.show(elementOf(opened));
  }

  return {
    open,
    close: menu.close,
    refresh,
  };
}

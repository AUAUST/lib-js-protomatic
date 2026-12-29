import { filter, includes, some } from "@auaust/toolkit/array";

import { commentName } from "#notes/constants";
import { boundsOf } from "#page/elements";
import { createMenu, type MenuEntry } from "#page/menus";
import { createOutline } from "#page/outline";
import {
  isAround,
  listReactionEntries,
  writeReactionName,
} from "#page/reactions";
import { listTagEntries } from "#page/tags";
import { nameField } from "#page/texts";
import type { Reaction } from "#page/client";
import type { ElementMenu } from "#page/commenting/apis";
import type { ElementMenuOptions } from "#page/commenting/types";
import type { LayerHost } from "#page/host";
import type { Point } from "#page/placing";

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

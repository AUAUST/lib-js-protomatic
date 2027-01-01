import { filter, includes, map, some } from "@auaust/toolkit/array";

import { writeTag, type Tag } from "#notes";
import { commentName } from "#notes/constants";
import { nameField } from "#page/authoring/entries";
import { isAround, listReactionEntries } from "#page/authoring/reactions";
import { listTagEntries } from "#page/authoring/tags";
import { createMenu, type MenuEntry } from "#page/interface/menus";
import { createOutline } from "#page/interface/outline";
import { centerOf } from "#page/reading/elements";
import type { ElementMenu } from "#page/features/commenting/apis";
import type { ElementMenuOptions } from "#page/features/commenting/types";
import type { Point } from "#page/interface/placing";
import type { LayerHost } from "#page/reading/host";

export function createElementMenu(
  host: LayerHost,
  {
    elementOf,
    entriesOf,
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

  function react(id: string, reaction: Tag): void {
    const name = writeTag(reaction);

    const entries = entriesOf(id);

    if (some(entries, ({ tag }) => writeTag(tag) === name)) {
      return;
    }

    const kept = filter(entries, ({ tag }) => {
      return !(includes(added, writeTag(tag)) && isAround(tag, reaction));
    });

    added = [...added, name];

    onReact(id, [
      ...kept,
      {
        tag: reaction,
        text: "",
        changed: "",
      },
    ]);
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
        chosen: map(entriesOf(id), ({ tag }) => tag),
        known,
        onChoose: (reaction) => void react(id, reaction),
        onWrite(reaction) {
          react(id, reaction);
          write(id, writeTag(reaction));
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

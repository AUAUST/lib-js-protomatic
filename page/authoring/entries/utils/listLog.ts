import { filter, find, flatMap, map } from "@auaust/toolkit/array";

import { writeEntry } from "#page/authoring/comments";
import { nameMeaning } from "#page/authoring/entries/utils/nameMeaning.ts";
import type { ExchangeEntry } from "#exchange";
import type { Entry } from "#notes";
import type { EntryPlace } from "#page/authoring/attachments";
import type { PageComment } from "#page/authoring/client";
import type { LogLine } from "#page/authoring/entries/types";

interface Said {
  entry: Entry;
  at: EntryPlace;
}

function listSaid(comment: PageComment): readonly Said[] {
  return flatMap(["entries", "replies"] as const, (list) => {
    return map(comment[list], (entry, index) => {
      return {
        entry,
        at: { list, index },
      };
    });
  });
}

/**
 * All said of a comment but the entry at `written`, answers standing between
 * what was written before and after them. A reply is fixed once answered.
 */
export function listLog(
  comment: PageComment,
  written: EntryPlace | null,
  answered: string | null,
  readExchange: (comment: PageComment) => readonly ExchangeEntry[],
): readonly LogLine[] {
  const left = new Set(listSaid(comment));

  function toLine({ entry, at }: Said): readonly LogLine[] {
    const { tag, text, changed } = entry;

    if (written?.list === at.list && written.index === at.index) {
      return [];
    }

    if (at.list === "entries") {
      return [
        {
          meaning: nameMeaning(tag),
          text,
          at,
        },
      ];
    }

    return [
      {
        meaning: "",
        text: writeEntry({
          speaker: "author",
          at: changed,
          reply: { tag, text },
        }),
        at: answered !== null && changed <= answered ? null : at,
      },
    ];
  }

  const exchange = readExchange({
    ...comment,
    replies: map([...left], ({ entry }) => entry),
  });

  const told = flatMap(exchange, (each): readonly LogLine[] => {
    if (each.speaker === "author" && each.choice === undefined) {
      const said = find([...left], ({ entry }) => {
        return (
          entry.changed === each.at &&
          entry.tag === each.reply?.tag &&
          entry.text === each.reply.text
        );
      });

      if (!said) {
        return [];
      }

      left.delete(said);

      return toLine(said);
    }

    return [
      {
        meaning: "",
        text: writeEntry(each),
        at: null,
      },
    ];
  });

  return filter(
    [...flatMap([...left], toLine), ...told],
    ({ meaning, text }) => {
      return meaning !== "" || text !== "";
    },
  );
}

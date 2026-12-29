import {
  find,
  flatMap,
  join,
  map,
  toReversed,
  toSorted,
} from "@auaust/toolkit/array";

import { keepNew } from "#reporting/reports/utils/keepNew.ts";
import type { AlikeElements } from "#notes";
import type { RuleUses } from "#project/sources";
import type { Detail, LocatedComment } from "#reporting/reports/types";

/**
 * A rule with what is known of its reach, `null` where nothing is.
 */
interface ReachedRule {
  selector: string;
  drawn: number | null;
  uses: RuleUses | null;
}

const listed = 3;

/**
 * The rules of an element, those drawing the fewest others first: a change to it
 * alone most likely lands there. Among equals, the later one wins its page.
 */
function reachedRules({ reach, uses }: LocatedComment): readonly ReachedRule[] {
  const drawn = reach?.rules ?? [];

  const selectors = new Set([
    ...map(drawn, ({ selector }) => selector),
    ...map(uses ?? [], ({ selector }) => selector),
  ]);

  return toSorted(
    map(toReversed([...selectors]), (selector) => {
      return {
        selector,
        drawn: find(drawn, (rule) => rule.selector === selector)?.drawn ?? null,
        uses: find(uses ?? [], (rule) => rule.selector === selector) ?? null,
      };
    }),
    (one, other) => (one.drawn ?? 0) - (other.drawn ?? 0),
  );
}

function writeLooks({ job, looks, rest }: AlikeElements): string {
  const written = map(looks, ({ label, count, gaps }) => {
    const styles = map(gaps, ({ name, value, commented }) => {
      return `${name} ${value} (here ${commented})`;
    });

    return `${count}× as ${label}, ${join(styles, ", ")}`;
  });

  return `Other ${job} of the page: ${join([...written, ...(rest > 0 ? [`${rest} in other looks`] : [])], "; ")}`;
}

/**
 * Writes what else a change to the element of a comment would concern, as facts
 * alone: whether a shared look may change is for the project to say.
 */
export function createReachWriter(
  pathOf: (file: string) => string,
  told: Set<string>,
  detail: Detail,
): (comment: LocatedComment) => readonly string[] {
  function writeFiles(files: readonly string[]): string {
    const shown = join(map(files.slice(0, listed), pathOf), ", ");

    return files.length > listed
      ? `${shown} and ${files.length - listed} more`
      : shown;
  }

  function writeUses({ files, possible }: RuleUses): readonly string[] {
    if (files === null) {
      return ["selects by no name, so its uses in the code cannot be known"];
    }

    return [
      files.length > 0
        ? `used in ${writeFiles(files)}`
        : "no file found writing its names",
      ...(possible.length > 0
        ? [`maybe not all: ${writeFiles(possible)} may use it too`]
        : []),
      ...(files.length + possible.length === 0
        ? ["code may compose them, so its uses cannot be known"]
        : []),
    ];
  }

  function writeRule({ selector, drawn, uses }: ReachedRule): string {
    const facts = [
      ...(drawn === null ? [] : [`draws ${drawn} here`]),
      ...(uses ? writeUses(uses) : []),
    ];

    return `${selector} ${join(facts, ", ")}`;
  }

  function writeBriefly({ selector, drawn, uses }: ReachedRule): string {
    const files = uses?.files?.length
      ? `${uses.files.length}${uses.possible.length > 0 ? "+" : ""} file${uses.files.length > 1 ? "s" : ""}`
      : "files unknown";

    return join(
      [
        `${selector} ${drawn === null ? "" : `${drawn}×`}`,
        ...(uses ? [files] : []),
      ],
      ", ",
    );
  }

  function writeRuleReach(comment: LocatedComment): readonly string[] {
    const rules = reachedRules(comment);

    if (detail === "full") {
      return flatMap(keepNew(map(rules, writeRule), told), (text, index) => {
        return [...(index === 0 ? ["Reach of its rules:"] : []), `  ${text}`];
      });
    }

    const kept = detail === "lines" ? rules.slice(0, listed) : rules;

    const shown = keepNew(map(kept, writeBriefly), told);

    const rest = rules.length - kept.length;

    return shown.length > 0
      ? [
          `Reach: ${join([...shown, ...(rest > 0 ? [`${rest} more in \`styles\``] : [])], "; ")}`,
        ]
      : [];
  }

  function writeAlike({ reach }: LocatedComment): readonly string[] {
    const alike = reach?.alike;

    if (!alike || alike.looks.length === 0) {
      return [];
    }

    if (detail !== "lines") {
      return keepNew([writeLooks(alike)], told);
    }

    const count = (
      alike.rest + alike.looks.reduce((sum, look) => sum + look.count, 0)
    );

    return [`Other ${alike.job} of the page looking otherwise: ${count}`];
  }

  return (comment) => {
    return [...writeRuleReach(comment), ...writeAlike(comment)];
  };
}

import { basename } from "node:path";

import { isString } from "@auaust/toolkit";

import { createPlaceWriter } from "#reports/utils/createPlaceWriter.ts";
import { quote } from "#reports/utils/quote.ts";
import { shortenPath } from "#reports/utils/shortenPath.ts";
import { describeNeighbours, type ScaleSteps } from "#scales";
import type { Detail, LocatedComment, Reaction } from "#reports/types";
import type {
  Declaration,
  FoundRules,
  MissingRules,
  StyledElement,
} from "#sources";

interface ReportOptions {
  /**
   * When it was sent.
   */
  at: string;
  /**
   * The folder of the comments, as the agent named it.
   */
  savedIn: string;
  /**
   * How many saved comments it leaves out.
   */
  others: number;
  /**
   * The folder its paths start from.
   */
  from: string;
  /**
   * The other folders of the project, each written in full once.
   */
  folders: readonly string[];
  scales: readonly ScaleSteps[];
  /**
   * How many characters it may take before its styles, alone, give way,
   * `null` for any.
   */
  room: number | null;
}

function writeReaction({ verdict, subject, point }: Reaction): string {
  return [verdict, subject, point].filter((part) => part !== null).join(" › ");
}

function writeProperties(
  { rules }: StyledElement,
  found: FoundRules,
): readonly string[] {
  const values = new Map(
    rules.flatMap(({ properties }) => Object.entries(properties)),
  );

  const written = found.found
    .flatMap(({ declarations }) => {
      return declarations.flatMap(({ text }) => {
        return [...text.matchAll(/--[\w-]+(?![\w-]|\s*:)/gu)];
      });
    })
    .map(([name]) => name);

  const names = new Set([
    ...written,
    ...[...values.keys()].filter((name) => {
      return values.get(name) !== "" && !/^--(?:un|tw)-/u.test(name);
    }),
  ]);

  return [...names].map((name) => {
    return `${name}: ${values.get(name)?.replaceAll(/\s+/gu, " ") || "not set"}`;
  });
}

/**
 * Each with its line where that is not the one told before it.
 */
function writeDeclarations(declarations: readonly Declaration[]): string {
  return declarations
    .map(({ line, text }, index) => {
      const told = declarations[index - 1]?.line ?? line;

      return line === told ? text : `:${line} ${text}`;
    })
    .join("; ");
}

/**
 * All that sets the styles of an element.
 */
function writeCode(
  { label, style }: StyledElement,
  { found }: FoundRules,
): string {
  return [
    label.replaceAll(".", " "),
    style,
    ...found.flatMap(({ declarations }) => {
      return declarations.map(({ text }) => text);
    }),
  ].join(" ");
}

function writeWhere(
  { address, moment, facts }: LocatedComment,
  previous?: LocatedComment,
): string {
  const [page = "", step = ""] = address.split("#");

  const isSamePage = previous?.address.split("#")[0] === page;

  const isSameMoment = (
    previous?.moment === moment && previous.facts.join() === facts.join()
  );

  if (isSamePage && isSameMoment) {
    return previous.address === address
      ? "Same page and window as above"
      : `Same page and window as above, at #${step}`;
  }

  return [`At ${address}`, moment, ...facts].join(", ");
}

function writeGaps({ source, markup }: LocatedComment): readonly string[] {
  const gaps = [
    source &&
      source.unread.length > 0 &&
      `Style sheets not read, of another origin: ${source.unread.join(", ")}`,
    !source &&
      "Rules not found: the page recorded none, or an earlier version saved this",
    !markup &&
      "Places not found: the server that saved this told no folder of its files",
  ];

  return gaps.filter(isString);
}

function writeTexts(comment: LocatedComment): readonly string[] {
  return (["confident", "unsure", "remember"] as const)
    .filter((name) => comment[name] !== "")
    .map((name) => `${name}: ${comment[name]}`);
}

function writeHeading(
  { id, name, customElement, isDraft }: LocatedComment,
  index: number,
): readonly string[] {
  return [
    `## ${index + 1}. ${name}${customElement ? ` in ${customElement}` : ""}${isDraft ? " (draft, may stop short)" : ""}`,
    `Id: ${id}`,
  ];
}

/**
 * The command to run once the edits are in.
 */
function writeHandling(
  savedIn: string,
  comments: readonly LocatedComment[],
): readonly string[] {
  if (comments.length === 0) {
    return [];
  }

  const words = [savedIn, ...comments.map(({ id }) => id)].map(quote);

  return [
    "",
    "Once the edits are in, mark as handled the comments acted on, leaving out any answered by a question:",
    `pnpm exec protomatic handle ${words.join(" ")}`,
  ];
}

/**
 * Writes the report of a Send for an agent, each rule in full once.
 */
export function writeReport(
  comments: readonly LocatedComment[],
  options: ReportOptions,
): string {
  const { room } = options;

  const full = writeAt(comments, options, "full");

  if (room === null || full.length <= room) {
    return full;
  }

  const placed = writeAt(comments, options, "places");

  return placed.length <= room ? placed : writeAt(comments, options, "lines");
}

function writeAt(
  comments: readonly LocatedComment[],
  { at, savedIn, others, from, folders, scales }: ReportOptions,
  detail: Detail,
): string {
  const told = new Set<string>();

  const named = new Set<string>();

  const isShort = detail === "lines";

  function pathOf(file: string): string {
    const { path, folder } = shortenPath(file, from, folders);

    if (folder !== null) {
      named.add(folder);
    }

    return path;
  }

  const { writeMarkup, writeScripts } = createPlaceWriter(pathOf, detail);

  /**
   * Those not told yet, and a word for the rest.
   */
  function keepNew(texts: readonly string[]): readonly string[] {
    const fresh = texts.filter((text) => !told.has(text));

    for (const text of fresh) {
      told.add(text);
    }

    return fresh.length < texts.length ? [...fresh, "others as above"] : fresh;
  }

  function writeMissing({ selectors, sheet, cause }: MissingRules): string {
    const place = sheet === null ? "" : ` in ${pathOf(sheet)}`;

    const names = keepNew(selectors).join(" | ");

    return `  Not found${place}: ${names} (${cause})`;
  }

  function writeRules({ found, missing }: FoundRules): readonly string[] {
    return [
      ...found.map((rule, index) => {
        const { file, selector, conditions, declarations } = rule;

        const line = declarations[0]?.line ?? 1;

        const place = `${pathOf(file)}:${line}`;

        const isSameFile = found[index - 1]?.file === file;

        const body = told.has(place)
          ? "(above)"
          : `{ ${writeDeclarations(declarations)} }`;

        told.add(place);

        return `  ${[isSameFile ? `:${line}` : place, ...conditions, selector, body].join(" ")}${rule.isCertain ? "" : " (or another written alike)"}`;
      }),
      ...missing.map(writeMissing),
    ];
  }

  /**
   * The lines of the rules, by file.
   */
  function writeBriefly({ found }: FoundRules): readonly string[] {
    const files = [
      ...Map.groupBy(found, ({ file }) => {
        return file;
      }),
    ].map(([file, rules]) => {
      const places = rules.map(({ selector, declarations }) => {
        const line = declarations[0]?.line ?? 1;

        return detail === "places" ? `${line} ${selector}` : String(line);
      });

      return `${pathOf(file)}:${places.join(detail === "places" ? " | " : ",")}`;
    });

    return files.length > 0
      ? [`${isShort ? "" : "  "}Rules: ${keepNew(files).join("; ")}`]
      : [];
  }

  function writeStyled(
    title: string,
    element: StyledElement,
    found: FoundRules,
  ): readonly string[] {
    const { x, y, width, height } = element.box;

    if (isShort) {
      return writeBriefly(found);
    }

    if (detail !== "full") {
      return [
        `${title}: ${element.label}, ${width}×${height} at ${x},${y}`,
        ...writeBriefly(found),
      ];
    }

    const properties = keepNew(writeProperties(element, found));

    const steps = keepNew(
      describeNeighbours(writeCode(element, found), scales),
    );

    return [
      `${title}: ${element.label}, ${width}×${height} at ${x},${y}${element.style ? `, style="${element.style}"` : ""}`,
      ...writeRules(found),
      ...(found.found.length + found.missing.length === 0
        ? ["  No rule of its own"]
        : []),
      ...(properties.length > 0 ? [`  ${properties.join("; ")}`] : []),
      ...(steps.length > 0 ? [`  On a scale: ${steps.join("; ")}`] : []),
    ];
  }

  function writeComment(
    comment: LocatedComment,
    index: number,
  ): readonly string[] {
    const { source, rules, parentRules, markup } = comment;

    const previous = comments[index - 1];

    return [
      "",
      ...writeHeading(comment, index),
      ...comment.reactions.map(writeReaction),
      ...writeTexts(comment),
      writeWhere(comment, previous),
      ...(markup ? [writeMarkup(markup), ...writeScripts(markup)] : []),
      ...(source && rules ? writeStyled("Element", source, rules) : []),
      ...(source?.parent && parentRules && detail !== "lines"
        ? writeStyled("Parent", source.parent, parentRules)
        : []),
      ...writeGaps(comment),
    ];
  }

  const written = comments.flatMap(writeComment);

  return [
    `Sent ${at}: ${comments.length} written or changed, ${others} other${others === 1 ? "" : "s"} unchanged.`,
    ...[...named].map((folder) => `${basename(folder)}/ is ${folder}/`),
    ...(detail === "full"
      ? []
      : [
          `Styles are shortened: \`pnpm exec protomatic styles ${quote(savedIn)} <id>\` gives a comment with them whole. Scripts are those naming the element, likeliest first.`,
        ]),
    ...written,
    ...writeHandling(savedIn, comments),
    "",
  ].join("\n");
}

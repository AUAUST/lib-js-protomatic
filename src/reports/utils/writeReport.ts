import { basename } from "node:path";

import { isString } from "@auaust/toolkit";
import { filter, flat, flatMap, join, map } from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { entries } from "@auaust/toolkit/object";
import { split } from "@auaust/toolkit/string";

import { nameOf, type Reaction, type StyledElement } from "#notes";
import { writePrivate } from "#privacy";
import { createPlaceWriter } from "#reports/utils/createPlaceWriter.ts";
import { quote } from "#reports/utils/quote.ts";
import { shortenPath } from "#reports/utils/shortenPath.ts";
import { describeNeighbours, type ScaleSteps } from "#scales";
import { writeLeftOut } from "#states";
import type { Detail, LocatedComment } from "#reports/types";
import type { Declaration, FoundRules, MissingRules } from "#sources";

interface ReportOptions {
  /**
   * What the comments are, in one line.
   */
  opening: string;
  /**
   * Those told apart, their author maybe still writing them.
   */
  pending: readonly LocatedComment[];
  /**
   * The folder of the comments, as the agent named it.
   */
  savedIn: string;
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

function writeReaction({ verdict, subject, point, text }: Reaction): string {
  const name = join(
    filter([verdict, subject, point], (part) => {
      return part !== null;
    }),
    " › ",
  );

  return text === "" ? name : `${name}: ${text}`;
}

function writeProperties(
  { rules }: StyledElement,
  found: FoundRules,
): readonly string[] {
  const values = new Map(
    flatMap(rules, ({ properties }) => entries(properties)),
  );

  const written = map(
    flatMap(found.found, ({ declarations }) => {
      return flatMap(declarations, ({ text }) => {
        return [...text.matchAll(/--[\w-]+(?![\w-]|\s*:)/gu)];
      });
    }),
    ([name]) => name,
  );

  const names = new Set([
    ...written,
    ...filter([...values.keys()], (name) => {
      return values.get(name) !== "" && !/^--(?:un|tw)-/u.test(name);
    }),
  ]);

  return map([...names], (name) => {
    return `${name}: ${values.get(name)?.replaceAll(/\s+/gu, " ") || "not set"}`;
  });
}

/**
 * Each with its line where that is not the one told before it.
 */
function writeDeclarations(declarations: readonly Declaration[]): string {
  return join(
    map(declarations, ({ line, text }, index) => {
      const told = declarations[index - 1]?.line ?? line;

      return line === told ? text : `:${line} ${text}`;
    }),
    "; ",
  );
}

/**
 * All that sets the styles of an element.
 */
function writeCode(
  { label, style }: StyledElement,
  { found }: FoundRules,
): string {
  return join(
    [
      label.replaceAll(".", " "),
      style,
      ...flatMap(found, ({ declarations }) => {
        return map(declarations, ({ text }) => text);
      }),
    ],
    " ",
  );
}

function writeWhere(
  { address, moment, told }: LocatedComment,
  previous?: LocatedComment,
): string {
  const [page = "", step = ""] = split(address, "#");

  const isSamePage = (
    previous !== undefined && split(previous.address, "#")[0] === page
  );

  const isSameMoment = (
    previous?.moment === moment && join(previous.told) === join(told)
  );

  if (isSamePage && isSameMoment) {
    return previous.address === address
      ? "Same page and window as above"
      : `Same page and window as above, at #${step}`;
  }

  return join([`At ${address}`, moment, ...told], ", ");
}

function writeGaps({
  element,
  source,
  markup,
}: LocatedComment): readonly string[] {
  if (!element) {
    return [];
  }

  const gaps = [
    source &&
      source.unread.length > 0 &&
      `Style sheets not read, of another origin: ${join(source.unread, ", ")}`,
    !source &&
      "Rules not found: the page recorded none, or an earlier version saved this",
    !markup && "Places not found: no Send told where the files are",
  ];

  return filter(gaps, isString);
}

function writeKept({
  leftOut,
  storageLeftOut,
}: LocatedComment): readonly string[] {
  const without = writeLeftOut(storageLeftOut);

  return [
    ...writePrivate(leftOut),
    ...(without === null ? [] : [`Its step was kept ${without}`]),
  ];
}

function writeTexts(comment: LocatedComment): readonly string[] {
  const texts = map(
    filter(["confident", "unsure", "remember"] as const, (name) => {
      return comment[name] !== "";
    }),
    (name) => {
      return `${name}: ${comment[name]}`;
    },
  );

  const own = map(comment.kinds, ({ name, text }) => `${name}: ${text}`);

  return [...texts, ...own];
}

function writeHeading(
  comment: LocatedComment,
  index: number,
): readonly string[] {
  const { id, element, draft } = comment;

  const customElement = element?.customElement;

  return [
    `## ${index + 1}. ${nameOf(comment)}${customElement ? ` in ${customElement}` : ""}${draft ? " (draft, may stop short)" : ""}`,
    `Id: ${id}`,
  ];
}

/**
 * What the comments are, and how to read the rest.
 */
function writeOpening(
  { opening, savedIn }: ReportOptions,
  named: readonly string[],
  detail: Detail,
): readonly string[] {
  return [
    opening,
    ...map(named, (folder) => `${basename(folder)}/ is ${folder}/`),
    ...(detail === "full"
      ? []
      : [
          `Styles are shortened: \`pnpm protomatic styles ${quote(savedIn)} <id>\` gives a comment with them whole. Scripts are those naming the element, likeliest first.`,
        ]),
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

  const words = map([savedIn, ...map(comments, ({ id }) => id)], quote);

  return [
    "",
    "Once the edits are in, mark as handled the comments acted on, leaving out any answered by a question:",
    `pnpm protomatic handle ${join(words, " ")}`,
  ];
}

function writePendingNotice(
  pending: readonly LocatedComment[],
): readonly string[] {
  return pending.length > 0
    ? [
        "",
        "Not reported yet, new or changed since: their author may still be writing them. Act on them once `wait` reports them, or their author is done.",
      ]
    : [];
}

/**
 * Puts what each comment tells in order, those pending apart, after the
 * command leaving them out.
 */
function arrange(
  written: readonly (readonly string[])[],
  comments: readonly LocatedComment[],
  { savedIn, pending }: ReportOptions,
): readonly string[] {
  return [
    ...flat(written.slice(0, comments.length)),
    ...writeHandling(savedIn, comments),
    ...writePendingNotice(pending),
    ...flat(written.slice(comments.length)),
  ];
}

/**
 * Writes comments for an agent, each rule in full once.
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
  options: ReportOptions,
  detail: Detail,
): string {
  const { pending, from, folders, scales } = options;

  const all = [...comments, ...pending];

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
    const fresh = filter(texts, (text) => !told.has(text));

    for (const text of fresh) {
      told.add(text);
    }

    return fresh.length < texts.length ? [...fresh, "others as above"] : fresh;
  }

  function writeMissing({ selectors, sheet, cause }: MissingRules): string {
    const place = sheet === null ? "" : ` in ${pathOf(sheet)}`;

    const names = join(keepNew(selectors), " | ");

    return `  Not found${place}: ${names} (${cause})`;
  }

  function writeRules({ found, missing }: FoundRules): readonly string[] {
    return [
      ...map(found, (rule, index) => {
        const { file, selector, conditions, declarations } = rule;

        const line = declarations[0]?.line ?? 1;

        const place = `${pathOf(file)}:${line}`;

        const isSameFile = found[index - 1]?.file === file;

        const body = told.has(place)
          ? "(above)"
          : `{ ${writeDeclarations(declarations)} }`;

        told.add(place);

        return `  ${join([isSameFile ? `:${line}` : place, ...conditions, selector, body], " ")}${rule.isCertain ? "" : " (or another written alike)"}`;
      }),
      ...map(missing, writeMissing),
    ];
  }

  /**
   * The lines of the rules, by file.
   */
  function writeBriefly({ found }: FoundRules): readonly string[] {
    const files = map(
      [
        ...groupByToMap(found, ({ file }) => {
          return file;
        }),
      ],
      ([file, rules]) => {
        const places = map(rules, ({ selector, declarations }) => {
          const line = declarations[0]?.line ?? 1;

          return detail === "places" ? `${line} ${selector}` : String(line);
        });

        return `${pathOf(file)}:${join(places, detail === "places" ? " | " : ",")}`;
      },
    );

    return files.length > 0
      ? [`${isShort ? "" : "  "}Rules: ${join(keepNew(files), "; ")}`]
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
      ...(properties.length > 0 ? [`  ${join(properties, "; ")}`] : []),
      ...(steps.length > 0 ? [`  On a scale: ${join(steps, "; ")}`] : []),
    ];
  }

  function writeComment(
    comment: LocatedComment,
    index: number,
  ): readonly string[] {
    const { source, rules, parentRules, markup } = comment;

    const previous = all[index - 1];

    return [
      "",
      ...writeHeading(comment, index),
      ...map(comment.reactions, writeReaction),
      ...writeTexts(comment),
      writeWhere(comment, previous),
      ...writeKept(comment),
      ...(markup ? [writeMarkup(markup), ...writeScripts(markup)] : []),
      ...(source && rules ? writeStyled("Element", source, rules) : []),
      ...(source?.parent && parentRules && detail !== "lines"
        ? writeStyled("Parent", source.parent, parentRules)
        : []),
      ...writeGaps(comment),
    ];
  }

  const written = map(all, writeComment);

  return join(
    [
      ...writeOpening(options, [...named], detail),
      ...arrange(written, comments, options),
      "",
    ],
    "\n",
  );
}

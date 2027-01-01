import { basename } from "node:path";

import { filter, join, map } from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";
import { addIfAbsent } from "@auaust/toolkit/setlike";

import { quote, shortenPath } from "#foundation/printing";
import { nameOf, type Reaction, type StyledElement } from "#notes";
import { choiceNames } from "#notes/constants";
import { describeNeighbours, type ScaleSteps } from "#project/scales";
import { arrangeComments } from "#reporting/reports/utils/arrangeComments.ts";
import { createPlaceWriter } from "#reporting/reports/utils/createPlaceWriter.ts";
import { createReachWriter } from "#reporting/reports/utils/createReachWriter.ts";
import { keepNew } from "#reporting/reports/utils/keepNew.ts";
import { writeAsked } from "#reporting/reports/utils/writeAsked.ts";
import { writeCode } from "#reporting/reports/utils/writeCode.ts";
import { writeDeclarations } from "#reporting/reports/utils/writeDeclarations.ts";
import { writeExchange } from "#reporting/reports/utils/writeExchange.ts";
import { writeGaps } from "#reporting/reports/utils/writeGaps.ts";
import { writeKept } from "#reporting/reports/utils/writeKept.ts";
import { writeProperties } from "#reporting/reports/utils/writeProperties.ts";
import { writeTakenBack } from "#reporting/reports/utils/writeTakenBack.ts";
import { writeTexts } from "#reporting/reports/utils/writeTexts.ts";
import { writeWhere } from "#reporting/reports/utils/writeWhere.ts";
import type { FoundRules, MissingRules } from "#project/sources";
import type { Detail, LocatedComment } from "#reporting/reports/types";

interface ReportOptions {
  /**
   * What the comments are, in one line.
   */
  opening: string;
  /**
   * What the verdicts on variants settle, in lines.
   */
  verdicts: readonly string[];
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

const choices = { keep: "kept", drop: "dropped" } as const;

function writeReaction({ verdict, subject, point, text }: Reaction): string {
  const name = join(
    filter([verdict, subject, point], (part) => {
      return part !== null;
    }),
    " › ",
  );

  return text === "" ? name : `${name}: ${text}`;
}

function writeHeading(
  comment: LocatedComment,
  index: number,
  detail: Detail,
): readonly string[] {
  const { id, element, draft, exchange, judged, takenBack, verdict } = comment;

  const customElement = element?.customElement;

  return [
    `## ${index + 1}. ${nameOf(comment)}${verdict ? `: ${verdict.choice}, told above` : ""}${judged ? `: ${choices[judged]} by its author` : ""}${takenBack ? `: ${choiceNames[takenBack]} taken back by its author` : ""}${customElement ? ` in ${customElement}` : ""}${draft ? " (draft, may stop short)" : ""}`,
    `Id: ${id}`,
    ...writeExchange(exchange, detail),
  ];
}

/**
 * What the comments are, and how to read the rest.
 */
function writeOpening(
  { opening, verdicts, savedIn }: ReportOptions,
  named: readonly string[],
  detail: Detail,
): readonly string[] {
  return [
    opening,
    ...verdicts,
    ...map(named, (folder) => `${basename(folder)}/ is ${folder}/`),
    ...(detail === "full"
      ? []
      : [
          `Styles are shortened: \`pnpm protomatic styles ${quote(savedIn)} <id>\` gives a comment with them whole. Scripts are those naming the element, likeliest first. In Reach, 12× is how many elements of the page a rule draws, then in how many files the project writes its names, + where more may use it.`,
        ]),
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

  const writeReach = createReachWriter(pathOf, told, detail);

  function writeMissing({ selectors, sheet, cause }: MissingRules): string {
    const place = sheet === null ? "" : ` in ${pathOf(sheet)}`;

    const names = join(keepNew(selectors, told), " | ");

    return `  Not found${place}: ${names} (${cause})`;
  }

  function writeRules({ found, missing }: FoundRules): readonly string[] {
    return [
      ...map(found, (rule, index) => {
        const { file, selector, conditions, declarations } = rule;

        const line = declarations[0]?.line ?? 1;

        const place = `${pathOf(file)}:${line}`;

        const isSameFile = found[index - 1]?.file === file;

        const block = `{ ${writeDeclarations(declarations)} }`;

        const body = addIfAbsent(told, place + block) ? block : "(above)";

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
      ? [`${isShort ? "" : "  "}Rules: ${join(keepNew(files, told), "; ")}`]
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

    const properties = keepNew(writeProperties(element, found), told);

    const steps = keepNew(
      describeNeighbours(writeCode(element, found), scales),
      told,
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
      ...writeHeading(comment, index, detail),
      ...map(comment.reactions, writeReaction),
      ...(comment.verdict ? [] : writeTexts(comment)),
      ...writeTakenBack(comment),
      ...writeAsked(comment.exchange, comment.draft),
      writeWhere(comment, previous),
      ...writeKept(comment),
      ...(markup ? [writeMarkup(markup), ...writeScripts(markup)] : []),
      ...(source && rules ? writeStyled("Element", source, rules) : []),
      ...(source?.parent && parentRules && detail !== "lines"
        ? writeStyled("Parent", source.parent, parentRules)
        : []),
      ...writeReach(comment),
      ...writeGaps(comment),
    ];
  }

  const written = map(all, writeComment);

  return join(
    [
      ...writeOpening(options, [...named], detail),
      ...arrangeComments(written, comments, options),
      "",
    ],
    "\n",
  );
}

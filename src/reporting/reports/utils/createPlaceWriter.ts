import { filter, join, map } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import type { FoundMarkup, MarkupSearch, Place } from "#project/sources";
import type { Detail } from "#reporting/reports/types";

const listed = 3;

interface PlaceWriter {
  writeMarkup(search: MarkupSearch): string;
  writeScripts(search: MarkupSearch): readonly string[];
}

export function createPlaceWriter(
  pathOf: (file: string) => string,
  detail: Detail,
): PlaceWriter {
  const isShort = detail === "lines";

  function writePlaces(places: readonly Place[]): string {
    const shown = join(
      map(
        places.slice(0, listed),
        ({ file, line }) => `${pathOf(file)}:${line}`,
      ),
      ", ",
    );

    return places.length > listed
      ? `${shown} and ${places.length - listed} more`
      : shown;
  }

  /**
   * Names no file where many hold it, which would read as where to edit.
   */
  function writeCount({ trait, places }: FoundMarkup): string {
    if (places.length === 0) {
      return `${trait} not found`;
    }

    return places.length > listed
      ? `${trait} in ${places.length} places`
      : `${trait} in ${writePlaces(places)}`;
  }

  function writeScripts({ scripts }: MarkupSearch): readonly string[] {
    const shown = map(
      scripts.slice(0, isShort ? 2 : listed),
      ({ place, traits }, index) => {
        const why = detail === "full" || index === 0
          ? ` (${join(traits.slice(0, isShort ? 1 : 2), ", ")})`
          : "";

        return `${pathOf(place.file)}:${place.line}${why}`;
      },
    );

    return shown.length > 0
      ? [
          `${isShort ? "Scripts" : "Scripts naming it, likeliest first"}: ${join(shown, "; ")}`,
        ]
      : [];
  }

  function writeMarkup({
    found,
    others: rest,
    isLoaded,
  }: MarkupSearch): string {
    if (!found) {
      return `Written: not told: ${join(map(rest, writeCount), ", ")}`;
    }

    const aside = isLoaded === false ? "in files the page did not load, " : "";

    const several = found.places.length > 1
      ? `one of ${found.places.length}: `
      : "";

    const beside = filter(rest.slice(0, 1), ({ places }) => {
      return !isShort || (places.length > 0 && places.length <= listed);
    });

    const traits = [found.trait, ...map(beside, writeCount)];

    const why = join(
      isShort
        ? map(traits, (trait) => trim(trait.replace(/“.*”/u, "")))
        : traits,
      "; ",
    );

    const lines = found.isPart && detail === "full"
      ? map(found.places, ({ text }) => `\n  written there: ${text}`)
      : [];

    return `Written: ${aside}${several}${writePlaces(found.places)} (${why})${join(lines, "")}`;
  }

  return { writeMarkup, writeScripts };
}

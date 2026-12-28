import type { Detail } from "#reports/types";
import type { FoundMarkup, MarkupSearch, Place } from "#sources";

const listed = 3;

const countedOnly = 10;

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
    const shown = places
      .slice(0, listed)
      .map(({ file, line }) => `${pathOf(file)}:${line}`)
      .join(", ");

    return places.length > listed
      ? `${shown} and ${places.length - listed} more`
      : shown;
  }

  function writeCount({ trait, places }: FoundMarkup): string {
    if (places.length === 0) {
      return `${trait} not found`;
    }

    return places.length > countedOnly
      ? `${trait} in ${places.length} places`
      : `${trait} in ${places.length} places, ${writePlaces(places)}`;
  }

  function writeScripts({ scripts }: MarkupSearch): readonly string[] {
    const shown = scripts
      .slice(0, isShort ? 2 : listed)
      .map(({ place, traits }, index) => {
        const why = detail === "full" || index === 0
          ? ` (${traits.slice(0, isShort ? 1 : 2).join(", ")})`
          : "";

        return `${pathOf(place.file)}:${place.line}${why}`;
      });

    return shown.length > 0
      ? [
          `${isShort ? "Scripts" : "Scripts naming it, likeliest first"}: ${shown.join("; ")}`,
        ]
      : [];
  }

  function writeMarkup({
    found,
    others: rest,
    isLoaded,
  }: MarkupSearch): string {
    if (!found) {
      return `Written: not told: ${rest.map(writeCount).join(", ")}`;
    }

    const aside = isLoaded ? "" : "in files the page did not load, ";

    const several = found.places.length > 1
      ? `one of ${found.places.length}: `
      : "";

    const why = isShort
      ? found.trait.replace(/“.*”/u, "").trim()
      : [found.trait, ...rest.slice(0, 1).map(writeCount)].join("; ");

    const lines = found.isPart && detail === "full"
      ? found.places.map(({ text }) => `\n  written there: ${text}`)
      : [];

    return `Written: ${aside}${several}${writePlaces(found.places)} (${why})${lines.join("")}`;
  }

  return { writeMarkup, writeScripts };
}

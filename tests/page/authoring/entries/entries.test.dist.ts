import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { expect, test, vi } from "vitest";

import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { open, comment, readComments, reload } = shop;

test("entries no field shows alone are kept, with their dates, as another is changed", async () => {
  await open(shop.project.address);

  await comment("document.querySelector('h1')", "Old");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([{ draft: false }]);
  });

  const changed = "2026-12-01T10:00:00.000Z";

  const kept = [
    { ...said("Unsure", "Bluer"), changed },
    { ...said("Unsure", "Rounder"), changed },
    { ...said("Bad · Spacing · Too close · Top"), changed },
  ];

  const replies = [
    { ...said("Unsure", "Or not"), changed },
    { ...said("Good"), changed },
  ];

  const path = join(shop.project.folder, "comments.json");

  const file = JSON.parse(await readFile(path, "utf-8"));

  const [saved] = file.comments;

  await writeFile(
    path,
    JSON.stringify({
      ...file,
      comments: [
        {
          ...saved,
          entries: [...kept, ...saved.entries],
          replies,
        },
      ],
    }),
  );

  await reload();

  await comment("document.querySelector('h1')", "er");

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        draft: false,
        entries: [...kept, said("Confident", "Older")],
        replies,
      },
    ]);
  });
});

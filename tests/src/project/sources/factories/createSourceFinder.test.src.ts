import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";

import { beforeEach, expect, onTestFinished, test, vi } from "vitest";

import { map, toSorted } from "@auaust/toolkit/array";
import { entries, fromEntries } from "@auaust/toolkit/object";
import { raw } from "@auaust/toolkit/string";

import { createSourceFinder } from "#project/sources";

const run = promisify(execFile);

/**
 * A commit hook names its repository to Git, which `git init` would alter.
 */
beforeEach(() => {
  for (const name of ["GIT_DIR", "GIT_INDEX_FILE", "GIT_WORK_TREE"]) {
    vi.stubEnv(name, undefined);
  }

  return () => void vi.unstubAllEnvs();
});

const page = "http://localhost:5173/";

const rule = {
  selector: ".buy",
  conditions: [],
  properties: {},
  declarations: "",
};

function element(texts: readonly string[], loaded: readonly string[] | null) {
  return {
    tag: "button",
    id: "",
    classes: [],
    attributes: {},
    texts,
    around: [],
    loaded,
  };
}

async function openProject(
  files: Readonly<Record<string, string>>,
  drawing: readonly string[] = [],
) {
  const root = await mkdtemp(join(tmpdir(), "protomatic-"));

  onTestFinished(() => rm(root, { recursive: true }));

  for (const [name, text] of entries(files)) {
    await mkdir(dirname(join(root, name)), { recursive: true });

    await writeFile(join(root, name), text);
  }

  return {
    root,
    finder: createSourceFinder({
      server: "http://localhost:5173/@protomatic/",
      root,
      base: "/",
      folders: [root],
      loaded: map(drawing, (name) => join(root, name)),
      scales: [],
    }),
  };
}

const built = {
  ".gitignore": "/built\n",
  "source.js": "draw('Buy these shoes');",
  "built/page.js": "draw('Buy these shoes');",
  "built/page.css": ".buy { color: red }",
};

test("a file git ignores is never a place to edit, one it tracks is", async () => {
  const { root, finder } = await openProject({
    ...built,
    "built/kept.css": ".buy { color: red }",
  });

  await run("git", ["init"], { cwd: root });

  await run("git", ["add", "--force", "built/kept.css"], { cwd: root });

  const markup = await finder.findMarkup(
    element(["Buy these shoes"], ["/built/page.js"]),
    page,
  );

  expect(markup.found?.places).toEqual([
    expect.objectContaining({ file: join(root, "source.js") }),
  ]);

  const { found, missing } = await finder.findRules(
    [
      { ...rule, file: `${page}built/page.css` },
      { ...rule, file: `${page}built/kept.css` },
    ],
    page,
  );

  expect(found).toEqual([
    expect.objectContaining({ file: join(root, "built/kept.css") }),
  ]);

  expect(missing).toEqual([
    expect.objectContaining({ cause: expect.stringContaining("git ignores") }),
  ]);
});

test("a project out of git has no file ignored", async () => {
  const { root, finder } = await openProject(built);

  const { found } = await finder.findRules(
    [{ ...rule, file: `${page}built/page.css` }],
    page,
  );

  expect(found).toEqual([
    expect.objectContaining({ file: join(root, "built/page.css") }),
  ]);
});

test("whether a page loaded the files found is told only of pages the project's server wrote", async () => {
  const { finder } = await openProject({
    "index.html": "<title>Shop</title>",
    "parts/buy.liquid": "<button>Buy these shoes</button>",
  });

  const buy = element(["Buy these shoes"], []);

  const own = await finder.findMarkup(buy, `${page}deep/address`);

  const other = await finder.findMarkup(buy, "https://shop.test/");

  expect(own.isLoaded).toBe(false);
  expect(other.isLoaded).toBeNull();

  expect(other.found?.places).toEqual(own.found?.places);
});

test("an element holding several texts is found by its own name before a file of data holding one of them", async () => {
  const { root, finder } = await openProject({
    "hero.liquid": '<section class="hero-tall">{{ content }}</section>',
    "content.json": '{ "title": "Shoes made to last" }',
  });

  const hero = {
    ...element(["Shoes made to last", "Buy"], null),
    classes: ["hero-tall"],
  };

  const { found } = await finder.findMarkup(hero, "https://shop.test/");

  expect(found?.places).toEqual([
    expect.objectContaining({ file: join(root, "hero.liquid") }),
  ]);

  const { found: title } = await finder.findMarkup(
    { ...hero, texts: ["Shoes made to last"] },
    "https://shop.test/",
  );

  expect(title?.places).toEqual([
    expect.objectContaining({ file: join(root, "content.json") }),
  ]);
});

test("an element a component draws is told by the files its server ran, never by the names a test or data holds", async () => {
  const files = {
    "index.html": "<title>Shop</title>",
    "price.js": "draw({ class: 'price', text: amount });",
    "price.test.js": "expect(draw()).toBe('<b class=\"price\">Buy</b>');",
    "data.json": '{ "class": "price", "label": "Buy" }',
  };

  const price = { ...element(["Buy"], []), classes: ["price"] };

  const { root, finder } = await openProject(files, ["price.js"]);

  expect(await finder.findMarkup(price, page)).toMatchObject({
    found: { places: [{ file: join(root, "price.js") }] },
    isLoaded: false,
  });

  const { finder: unaware } = await openProject(files);

  expect(await unaware.findMarkup(price, page)).toMatchObject({
    found: null,
    others: [{ places: [] }, { places: [] }],
  });
});

test("rules of a style element are found in the template writing it, whatever server wrote the page", async () => {
  const card = "<style>.card { color: red }</style>";

  const { root, finder } = await openProject({
    "buy.liquid": "<p>Buy</p>\n<style>\n  .buy { color: red }\n</style>",
    ...fromEntries(
      map(["a", "b", "c", "d"], (name) => {
        return [`${name}.php`, card];
      }),
    ),
  });

  const address = "https://shop.test/shoes";

  const { found, missing } = await finder.findRules(
    map([".buy", ".card", ".gone"], (selector) => {
      return {
        ...rule,
        selector,
        file: address,
      };
    }),
    `${address}?size=40#top`,
  );

  expect(found).toEqual([
    expect.objectContaining({
      file: join(root, "buy.liquid"),
      declarations: [{ line: 3, text: "color: red" }],
      isCertain: true,
    }),
  ]);

  expect(missing).toMatchObject([
    { selectors: [".gone"] },
    { selectors: [".card"] },
  ]);
});

test("style sheets importing each other are read, and an address no one can decode is not", async () => {
  const { root, finder } = await openProject({
    "one.css": '@import "./other.css"; .buy { color: red }',
    "other.css": '@import "./one.css"; .sell { color: blue }',
  });

  const { found, missing } = await finder.findRules(
    [
      {
        ...rule,
        file: `${page}one.css`,
      },
      {
        ...rule,
        selector: ".sell",
        file: `${page}one.css`,
      },
      {
        ...rule,
        file: `${page}50%.css`,
      },
    ],
    `${page}50%`,
  );

  expect(map(found, ({ file }) => file)).toEqual([
    join(root, "one.css"),
    join(root, "other.css"),
  ]);

  expect(missing).toHaveLength(1);
});

test("the files using a rule are told, and those that may, by composing its name or writing part of it", async () => {
  const { root, finder } = await openProject({
    "index.html": '<a class="btn btn-large md:flex">Buy</a>',
    "sure.js": "draw({ class: 'btn btn-large' });",
    "composed.js": "draw({ class: `btn btn-${size}` });",
    "other.js": "draw({ class: 'btn-larger button' });",
    "styles.css": ".btn.btn-large { color: red }",
  });

  const large = await finder.findUses(".btn.btn-large:hover");

  expect(toSorted(large.files)).toEqual([
    join(root, "index.html"),
    join(root, "sure.js"),
  ]);

  expect(large.possible).toEqual([join(root, "composed.js")]);

  expect(await finder.findUses(raw`.md\:flex`)).toMatchObject({
    files: [join(root, "index.html")],
    possible: [],
  });

  expect(await finder.findUses(".gone > li")).toMatchObject({ files: [] });

  expect(await finder.findUses("ul > li")).toMatchObject({ files: null });
});

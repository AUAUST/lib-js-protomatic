import { expect, test, vi } from "vitest";

import {
  bar,
  draft,
  editor,
  isDrafting,
  isPicking,
  layer,
  outline,
  outlined,
  status,
} from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const { pick, openBar, reload, open, readComments } = shop;

const marks = `[...${layer}.shadowRoot.querySelectorAll('.mark')].filter((mark) => mark.checkVisibility()).length`;

/**
 * Notes each search of the document for an element or for shadow roots.
 */
const countSearches = `{
  window.searches = [];
  const search = Document.prototype.querySelectorAll;
  Document.prototype.querySelectorAll = function (selector) {
    if (selector === "*" || selector === "span") window.searches.push(selector);
    return search.call(this, selector);
  };
}`;

test("a text written first is kept until its element is picked, the page not told of the focus it lost", async () => {
  await open(shop.project.address);

  const openMenu = `(() => {
    const menu = document.createElement("nav");
    menu.innerHTML = "<button>Sizes</button><button>Colors</button>";
    document.querySelector("h1").after(menu);
    menu.addEventListener("focusout", ({ relatedTarget }) => {
      if (!menu.contains(relatedTarget)) menu.remove();
    });
    menu.firstChild.focus();
  })()`;

  const menuItem = "document.querySelector('nav button')";

  function call() {
    return shop.page.press("Space", { key: " ", alt: true });
  }

  function submit() {
    return shop.page.press("Enter", { key: "Enter", ctrl: true });
  }

  const focused = `${layer}.shadowRoot.activeElement?.firstChild?.data`;

  const isPlaced = `${outline}?.classList.contains('placed')`;

  await shop.page.evaluate(openMenu);

  await call();

  expect(await shop.page.evaluate(isDrafting)).toBe(true);

  await shop.page.call("Input.insertText", { text: "Too many" });

  await submit();

  expect(await shop.page.evaluate(isPicking)).toBe(true);

  expect(await shop.page.evaluate(bar)).toBeNull();

  await shop.page.press("Escape");

  await reload();

  await shop.page.evaluate(openMenu);

  await call();

  expect(await shop.page.evaluate(`${draft}.value`)).toBe("Too many");

  await shop.page.click(buttonNamed("Pick"));

  await shop.page.point(menuItem);

  expect(await shop.page.evaluate(outlined)).toBe("Too manybutton “Sizes”");

  await shop.page.click(menuItem);

  expect(await shop.page.evaluate(focused)).toBe("Confident");

  expect(await shop.page.evaluate(outlined)).toBe("Too manybutton “Sizes”");

  expect(await shop.page.evaluate(isPlaced)).toBe(false);

  await shop.page.press("Enter", { text: "\r" });

  expect(await shop.page.evaluate(isPlaced)).toBe(true);

  await shop.page.evaluate(
    `${outline}.getAnimations().forEach((sign) => sign.finish())`,
  );

  await vi.waitFor(async () => {
    expect(await shop.page.evaluate(outlined)).toBeUndefined();
  });

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        element: { tag: "button", text: "Sizes" },
        confident: "Too many",
        draft: false,
      },
    ]);
  });

  expect(await shop.page.evaluate(editor)).toBeNull();

  expect(await shop.page.evaluate("window.reached")).not.toContain("click");

  await shop.page.evaluate("document.querySelector('li button').focus()");

  expect(await shop.page.evaluate("document.querySelector('nav')")).toBeNull();

  await shop.page.evaluate(`
    globalThis.losses = 0;
    document.querySelector("li button").addEventListener("blur", () => losses++);
  `);

  await call();

  await call();

  await shop.page.evaluate("document.querySelector('li button').focus()");

  await shop.page.evaluate("document.querySelector('a').focus()");

  expect(await shop.page.evaluate("losses")).toBe(1);

  await call();

  expect(await shop.page.evaluate(`${draft}.value`)).toBe("");

  await shop.page.call("Input.insertText", { text: "Left" });

  await submit();

  await shop.page.click("document.querySelector('h1')");

  await shop.page.press("Escape");

  await call();

  await shop.page.call("Input.insertText", { text: "Whole" });

  await shop.page.click(buttonNamed("Page"));

  expect(await shop.page.evaluate(`${fieldNamed("Confident")}.value`)).toBe(
    "Whole",
  );

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        confident: "Too many",
      },
      {
        element: { tag: "h1" },
        confident: "Left",
      },
      {
        element: null,
        confident: "Whole",
      },
    ]);
  });
});

test("a component of the page is told the focus it lost to the layer once another of its elements takes it", async () => {
  await open(shop.project.address);

  const within = "document.querySelector('price-tag').shadowRoot";

  await shop.page.evaluate(`(() => {
    const root = ${within};
    window.heard = [];
    root.innerHTML = "<button>One</button><button>Two</button>";
    for (const type of ["focusin", "focusout"]) {
      root.addEventListener(type, ({ target }) => {
        window.heard.push(type + " " + target.textContent);
      });
    }
    root.firstChild.focus();
  })()`);

  await shop.page.press("Space", { key: " ", alt: true });

  expect(await shop.page.evaluate(isDrafting)).toBe(true);

  expect(await shop.page.evaluate("window.heard")).toEqual(["focusin One"]);

  await shop.page.evaluate(`${within}.lastChild.focus()`);

  expect(await shop.page.evaluate("window.heard")).toEqual([
    "focusin One",
    "focusout One",
    "focusin Two",
  ]);
});

test("a text written first goes on the reaction chosen for it, its subjects and points within reach of a mouse, keys and a finger", async () => {
  await open(shop.project.address);

  async function place(text: string, element: string): Promise<void> {
    await openBar();

    await shop.page.evaluate(`${draft}.focus()`);

    await shop.page.call("Input.insertText", { text });

    await shop.page.press("Enter", { key: "Enter", ctrl: true });

    await shop.page.click(`document.querySelector('${element}')`);
  }

  await place("By mouse", "h1");

  await shop.page.point(buttonNamed("Bad"));

  await shop.page.point(buttonNamed("Spacing"));

  await shop.page.click(buttonNamed("Too close"));

  expect(await shop.page.evaluate(bar)).toBeNull();

  await place("Again", "h1");

  await shop.page.point(buttonNamed("Bad"));

  await shop.page.point(buttonNamed("Spacing"));

  await shop.page.click(buttonNamed("Too close"));

  await place("By keys", "a");

  await shop.page.press("ArrowLeft");

  await shop.page.press("ArrowLeft");

  await shop.page.press("ArrowDown");

  await shop.page.press("ArrowDown");

  await shop.page.press("Enter", { text: "\r" });

  expect(await shop.page.evaluate(bar)).toBeNull();

  await place("At once", "price-tag");

  await shop.page.click(buttonNamed("Bad"));

  expect(await shop.page.evaluate(bar)).toBeNull();

  await place("By finger", "li button");

  await shop.page.call("Emulation.setTouchEmulationEnabled", { enabled: true });

  for (const name of ["Good", "Text", "Clear"]) {
    await shop.page.tap(buttonNamed(name));
  }

  expect(await shop.page.evaluate(bar)).toBeNull();

  const unwritten = {
    confident: "",
    unsure: "",
    remember: "",
    code: "",
    kinds: [],
    draft: false,
  };

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        ...unwritten,
        reactions: [
          {
            verdict: "bad",
            subject: "Spacing",
            point: "Too close",
            text: "By mouse\n\nAgain",
          },
        ],
      },
      {
        ...unwritten,
        reactions: [
          {
            verdict: "good",
            subject: "Text",
            point: null,
            text: "By keys",
          },
        ],
      },
      {
        ...unwritten,
        reactions: [
          {
            verdict: "bad",
            subject: null,
            point: null,
            text: "At once",
          },
        ],
      },
      {
        ...unwritten,
        reactions: [
          {
            verdict: "good",
            subject: "Text",
            point: "Clear",
            text: "By finger",
          },
        ],
      },
    ]);
  });
});

test("a text for the code is chosen by keys, and written in the menu of an element or on the page", async () => {
  await open(shop.project.address);

  await openBar();

  await shop.page.evaluate(`${draft}.focus()`);

  await shop.page.call("Input.insertText", { text: "Sort by family" });

  await shop.page.press("Enter", { key: "Enter", ctrl: true });

  await shop.page.click("document.querySelector('h1')");

  for (let moved = 0; moved < 3; moved += 1) {
    await shop.page.press("ArrowRight");
  }

  await shop.page.press("Enter", { text: "\r" });

  await pick();

  await shop.page.click("document.querySelector('a')");

  await shop.page.point(buttonNamed("Comment"));

  await shop.page.click(buttonNamed("Code"));

  await shop.page.call("Input.insertText", { text: "A field for it" });

  await shop.page.press("Escape");

  await openBar();

  await shop.page.click(buttonNamed("Page"));

  await shop.page.evaluate(`${fieldNamed("Code")}.focus()`);

  await shop.page.call("Input.insertText", { text: "Loads twice" });

  await shop.page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        element: { tag: "h1" },
        confident: "",
        code: "Sort by family",
      },
      {
        element: { tag: "a" },
        confident: "",
        code: "A field for it",
      },
      {
        element: null,
        confident: "",
        code: "Loads twice",
        draft: false,
      },
    ]);
  });
});

test("a reload keeps the author in the field, at the caret and at the place they were writing at", async () => {
  await open(shop.project.address);

  const focused = `${layer}.shadowRoot.activeElement?.closest("label")?.firstChild.data`;

  const fields = `[...${layer}.shadowRoot.querySelectorAll('.editor:not([hidden]) label')].filter((label) => label.checkVisibility()).map((label) => label.firstChild.data)`;

  const place = `(({ x, y }) => ({ x, y }))(${editor}.getBoundingClientRect())`;

  const unsure = fieldNamed("Unsure");

  await pick();

  await shop.page.click("document.querySelector('li button')");

  await shop.page.point(buttonNamed("Comment"));

  await shop.page.click(buttonNamed("Unsure"));

  await reload();

  await expect.poll(() => shop.page.evaluate(focused)).toBe("Unsure");

  expect(await shop.page.evaluate(fields)).toEqual(["Unsure"]);

  await shop.page.press("Escape");

  await shop.comment("document.querySelector('h1')", "Sure");

  await shop.page.click(unsure);

  await shop.page.call("Input.insertText", { text: "half a wo here" });

  await shop.page.evaluate(`${unsure}.setSelectionRange(9, 9)`);

  await shop.page.drag(`${editor}.querySelector("h2")`, { x: 40, y: 30 });

  const placed = await shop.page.evaluate(place);

  await shop.page.evaluate(`${unsure}.focus()`);

  await reload();

  await expect.poll(() => shop.page.evaluate(focused)).toBe("Unsure");

  expect(await shop.page.evaluate(place)).toEqual(placed);

  await shop.page.call("Input.insertText", { text: "rd" });

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { confident: "Sure", unsure: "half a word here" },
    ]);
  });
});

test("a panel opens again before the server answers, then shows what was written since elsewhere", async () => {
  await open(shop.project.address);

  await shop.comment("document.querySelector('h1')", "Older");

  await vi.waitFor(async () => {
    expect(await readComments()).toHaveLength(1);
  });

  const confident = `${fieldNamed("Confident")}?.value`;

  await shop.page.call("Page.enable");

  await shop.page.call("Page.addScriptToEvaluateOnNewDocument", {
    source: `{
      const ask = window.fetch;
      const late = new Promise((done) => { window.answer = done; });
      window.fetch = async (...asked) => {
        const answer = await ask(...asked);
        await late;
        if (window.isOlder || (asked[1]?.method ?? "GET") !== "GET") return answer;
        const text = await answer.text();
        return new Response(text.replaceAll("Older", "Newer").replaceAll(/"changed":\\s*"[^"]+"/gu, '"changed":"2999-01-01T00:00:00.000Z"'), answer);
      };
    }`,
  });

  await reload();

  await expect.poll(() => shop.page.evaluate(confident)).toBe("Older");

  await shop.page.evaluate("window.answer()");

  await expect.poll(() => shop.page.evaluate(confident)).toBe("Newer");
});

test("a keystroke searches the page for no comment looked for already", async () => {
  await open(shop.project.address);

  await shop.comment("document.querySelector('li span')", "Lost");

  await shop.page.press("Escape");

  await shop.redraw([]);

  await shop.comment("document.querySelector('h1')", "Here");

  await expect.poll(() => shop.page.evaluate(marks)).toBe(1);

  await shop.page.evaluate(countSearches);

  await shop.page.call("Input.insertText", { text: " and there" });

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      { confident: "Lost" },
      { confident: "Here and there" },
    ]);
  });

  expect(await shop.page.evaluate("window.searches")).toEqual([]);

  await shop.redraw(["Citadel", "Arzier", "Plasma"]);

  await expect.poll(() => shop.page.evaluate(marks)).toBe(2);

  expect(await shop.page.evaluate("window.searches")).not.toEqual([]);
});

test("a comment whose variant is not drawn causes no search of the page", async () => {
  await open(shop.project.address);

  await shop.page.evaluate(`window.protomatic = {
    variants: ["A", "B"].map((name) => ({ name, principle: name })),
    applyVariant() {},
  }`);

  await shop.page.press("Digit2", { alt: true });

  await shop.comment("document.querySelector('li span')", "Of B");

  await shop.page.press("Escape");

  await shop.page.press("Digit1", { alt: true });

  await expect.poll(() => shop.page.evaluate(status)).toMatch(/^0 comments/u);

  await shop.page.evaluate(countSearches);

  await shop.redraw(["Plasma"]);

  await shop.comment("document.querySelector('h1')", "Of A");

  await expect.poll(() => shop.page.evaluate(marks)).toBe(1);

  expect(await shop.page.evaluate("window.searches")).not.toContain("span");

  await shop.page.press("Escape");

  await shop.redraw(["Citadel", "Arzier", "Plasma"]);

  await shop.page.evaluate("window.searches = []; 0");

  await shop.page.press("Digit2", { alt: true });

  await expect.poll(() => shop.page.evaluate(marks)).toBe(1);

  expect(
    await shop.page.evaluate("document.querySelector('li span').textContent"),
  ).toBe("Citadel");
});

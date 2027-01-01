import { expect, test } from "vitest";

import { editor, layer, longLimit, nested, status } from "#tests/constants.ts";
import { buttonNamed } from "#tests/helpers/buttonNamed.ts";
import { fieldNamed } from "#tests/helpers/fieldNamed.ts";
import { logged } from "#tests/helpers/logged.ts";
import { runIn } from "#tests/helpers/runIn.ts";
import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const {
  openBar,
  toggleList,
  comment,
  open,
  send,
  readComments,
  answer,
  waitForSend,
} = shop;

test(
  "a comment shows on its variant alone, or in the container naming it, and is listed once that variant is gone",
  { timeout: longLimit },
  async () => {
    await shop.restart({
      page: `<!doctype html>
<title>Cups</title>
<h1>Cups</h1>
<main></main>
<section data-protomatic-variant="B"><b>Cup</b></section>
<script type="module">
  window.declare = (names) => {
    window.protomatic = {
      variants: names.map((name) => ({ name, principle: "Layout " + name })),
      applyVariant: async ({ name }) => {
        await new Promise((done) => setTimeout(done));
        await window.late;
        document.querySelector("main").innerHTML = "<b>Cup</b>";
        document.querySelector("main").className = name;
        window.drawn?.push(name);
      },
    };
  };
  declare(["B", "A"]);
</script>`,
      server: {
        cors: {},
      },
    });

    const marks = `${layer}.shadowRoot.querySelectorAll('.mark').length`;

    const shown = "document.querySelector('main').className";

    const list = `${layer}.shadowRoot.querySelector('.list').innerText`;

    function entryUnder(title: string): string {
      return `[...${layer}.shadowRoot.querySelectorAll('.list h2')].find((each) => each.textContent.startsWith('${title}')).nextElementSibling`;
    }

    await open(`${shop.project.address}?protomatic-variant=A`);

    await comment("document.querySelector('main b')", "Of A");

    await shop.page.press("Escape");

    await openBar();

    await shop.page.click(buttonNamed("Page"));

    await shop.page.call("Input.insertText", { text: "All of A" });

    await shop.page.press("Escape");

    expect(await shop.page.evaluate(status)).toBe("2 comments");

    await shop.page.press("Digit1", { alt: true });

    await expect.poll(() => shop.page.evaluate(shown)).toBe("B");

    await expect.poll(() => shop.page.evaluate(status)).toBe("0 comments");

    expect(await shop.page.evaluate(marks)).toBe(0);

    await openBar();

    await shop.page.click(buttonNamed("Page"));

    expect(await shop.page.evaluate(`${fieldNamed("Confident")}.value`)).toBe(
      "",
    );

    await shop.page.press("Escape");

    await shop.page.evaluate(
      "window.drawn = []; window.late = new Promise((done) => { window.draw = done; }); 0",
    );

    await toggleList();

    await shop.page.click(entryUnder("To send"));

    await shop.page.press("Digit1", { alt: true });

    await shop.page.evaluate("window.draw(); window.late = undefined; 0");

    await expect
      .poll(() => shop.page.evaluate("window.drawn"))
      .toEqual(["A", "B"]);

    expect(await shop.page.evaluate(editor)).toBeNull();

    await toggleList();

    await shop.page.click(entryUnder("To send"));

    await expect
      .poll(() => shop.page.evaluate(logged))
      .toContain("Confident: Of A");

    expect(await shop.page.evaluate(shown)).toBe("A");

    expect(await shop.page.evaluate("location.search")).toBe(
      "?protomatic-variant=A",
    );

    expect(await shop.page.evaluate(marks)).toBe(1);

    await shop.page.press("Escape");

    await comment("document.querySelector('section b')", "Of B");

    await shop.page.press("Escape");

    expect(await shop.page.evaluate(marks)).toBe(2);

    await send();

    const { stdout } = await waitForSend();

    expect(stdout).toContain("on variant A");

    expect(stdout).toContain("on variant B");

    const saved = await readComments();

    expect(saved).toMatchObject([
      { entries: [said("Confident", "Of A")], variant: "A" },
      { entries: [said("Confident", "All of A")], variant: "A" },
      { entries: [said("Confident", "Of B")], variant: "B" },
    ]);

    await shop.page.evaluate("declare(['B', 'C'])");

    await expect.poll(() => shop.page.evaluate(status)).toBe("1 comment");

    expect(await shop.page.evaluate(marks)).toBe(1);

    await answer([saved[0].id], "awaiting", "Which cup?");

    await expect
      .poll(() => shop.page.evaluate(status))
      .toBe("1 comment, 1 question for you");

    await toggleList();

    await expect.poll(() => shop.page.evaluate(list)).toContain("Which cup?");

    expect(await shop.page.evaluate(list)).toContain(
      "left on variant A, now gone",
    );

    await shop.page.click(entryUnder("For you"));

    expect(await shop.page.evaluate(`${editor}.innerText`)).toContain(
      "Which cup?",
    );

    expect(await shop.page.evaluate(shown)).toBe("B");

    await shop.page.press("Escape");

    await shop.page.evaluate("window.protomatic = {}");

    await expect
      .poll(() => {
        return shop.page.evaluate(status);
      })
      .toBe("3 comments, 1 question for you");

    await shop.page.evaluate("location.assign('/other')");

    await expect.poll(() => shop.page.evaluate(shown)).toBe("B");

    await expect
      .poll(() => {
        return shop.page.evaluate(status);
      })
      .toBe("3 comments, 1 question for you");

    await toggleList();

    await shop.page.click(entryUnder("For you"));

    await expect
      .poll(() => shop.page.evaluate(logged))
      .toContain("Confident: Of A");

    expect(
      await shop.page.evaluate("location.pathname + location.search"),
    ).toBe("/?protomatic-variant=A");

    expect(await shop.page.evaluate(shown)).toBe("A");
  },
);

test(
  "a question waits for its author in the bar and first in the list, whatever its variant or page, until answered or closed",
  { timeout: longLimit },
  async () => {
    await shop.restart({
      page: `<!doctype html>
<title>Cups</title>
<h1>Cups</h1>
<script>
  window.protomatic = {
    variants: ["A", "B"].map((name) => ({ name, principle: "Layout " + name })),
    applyVariant() {},
  };
</script>`,
      server: {
        cors: {},
      },
    });

    const headings = `[...${layer}.shadowRoot.querySelectorAll('.list h2')].map((each) => each.textContent)`;

    const questions = `[...${layer}.shadowRoot.querySelectorAll('.list .entry')].slice(0, 3).map((each) => each.querySelector('small').textContent)`;

    function told(count: string) {
      return expect.poll(() => shop.page.evaluate(status)).toBe(count);
    }

    for (const [address, text] of [
      ["other?protomatic-variant=A", "Elsewhere"],
      ["?protomatic-variant=B", "On another"],
      ["?protomatic-variant=A", "Shown"],
    ] as const) {
      await shop.page.call("Page.navigate", {
        url: `${shop.project.address}${address}`,
      });

      await expect
        .poll(() => {
          return shop.page.evaluate(`${status} ?? null`);
        })
        .toBeTruthy();

      await comment("document.querySelector('h1')", text);

      await shop.page.press("Escape");

      await expect
        .poll(async () => {
          return (await readComments()).at(-1)?.entries[0]?.text;
        })
        .toBe(text);
    }

    await told("2 comments");

    const [elsewhere, another, here] = await readComments();

    await answer([elsewhere.id, another.id, here.id], "awaiting", "Which?");

    await told("2 comments, 3 questions for you");

    await toggleList();

    expect(await shop.page.evaluate(headings)).toEqual(["For you · 3"]);

    expect(await shop.page.evaluate(questions)).toEqual([
      "on /other, variant A",
      "on variant B",
      expect.stringMatching(/^Awaiting you.*Which\?$/u),
    ]);

    await answer([elsewhere.id], "done");

    await told("1 comment, 2 questions for you, 1 to keep or drop");

    await shop.page.click(
      `${layer}.shadowRoot.querySelector('.list h2').nextElementSibling`,
    );

    await expect
      .poll(() => shop.page.evaluate(logged))
      .toContain("Confident: On another");

    await shop.page.call("Input.insertText", { text: ", the blue" });

    await told("1 comment, 1 question for you, 1 to keep or drop");

    await shop.page.press("Escape");

    await answer([here.id], "done");

    await told("1 comment, 2 to keep or drop");

    await toggleList();

    expect(await shop.page.evaluate(headings)).toEqual([
      "For you · 2",
      "To send · 1",
    ]);
  },
);

test("a variant is kept or dropped from its switcher, changed or taken back there, and a report opens on the verdicts", async () => {
  await shop.restart({
    page: `<!doctype html>
<title>Cups</title>
<main></main>
<script type="module">
  window.protomatic = {
    variants: ["A", "B", "C"].map((name) => ({ name, principle: "Layout " + name })),
    applyVariant: ({ name }) => { document.querySelector("main").textContent = name; },
  };
</script>`,
    server: {
      cors: {},
    },
  });

  const menu = `${nested}.innerText`;

  async function openVariants(name: string): Promise<void> {
    await openBar();

    await shop.page.point(buttonNamed(`Variant: ${name}`));
  }

  async function judge(choice: string, name: string): Promise<void> {
    await openVariants(name);

    await shop.page.click(buttonNamed(`${choice} ${name}`));
  }

  await open(shop.project.address);

  await judge("Drop", "A");

  await judge("Keep", "A");

  await openVariants("A");

  expect(await shop.page.evaluate(menu)).toContain("A: Layout A — Keep");

  await shop.page.click(buttonNamed("Keep A, with a text"));

  await shop.page.call("Input.insertText", { text: "Calm" });

  await shop.page.press("Escape");

  await shop.page.press("Digit2", { alt: true });

  await judge("Drop", "B");

  await shop.page.press("Digit3", { alt: true });

  await judge("Keep", "C");

  await judge("Keep", "C");

  await openVariants("C");

  expect(await shop.page.evaluate(menu)).toMatch(
    /A: Layout A — Keep[^]*B: Layout B — Drop[^]*C: Layout C(?! —)/u,
  );

  await shop.page.press("Escape");

  await shop.page.press("Escape");

  await send();

  const { stdout } = await waitForSend();

  expect(stdout).toContain(
    `Variants of /, by the verdicts of their author:
- Kept: A; confident: Calm
- Dropped: B
- Without a verdict: C. Not dropped: ask their author.`,
  );

  expect(stdout.indexOf("Variants of /")).toBeLessThan(stdout.indexOf("## 1."));

  const { stdout: passedOn } = await runIn(shop.project.folder)(
    "wait",
    shop.project.folder,
    "--passed-on",
  );

  expect(passedOn).toContain("- Kept: A; confident: Calm");

  expect(await readComments()).toMatchObject([
    {
      element: null,
      variant: "A",
      verdict: { choice: "keep", among: ["A", "B", "C"] },
    },
    {
      variant: "B",
      verdict: { choice: "drop" },
    },
  ]);
});

test("Alt and the arrows step through the variants, going round, unless fewer than two are declared", async () => {
  await shop.restart({
    page: `<!doctype html>
<title>Cups</title>
<main></main>
<input value="Cup">
<script type="module">
  window.declare = (names) => {
    window.protomatic = {
      variants: names.map((name) => ({ name, principle: "Layout " + name })),
      applyVariant: ({ name }) => { document.querySelector("main").textContent = name; },
    };
  };
  declare(["A", "B", "C"]);
  window.kept = [];
  addEventListener("keydown", (event) => window.kept.push(event.defaultPrevented));
</script>`,
    server: {
      cors: {},
    },
  });

  const shown = "document.querySelector('main').textContent";

  function step(code: string): Promise<void> {
    return shop.page.press(code, { alt: true });
  }

  await open(shop.project.address);

  await step("ArrowLeft");

  await expect.poll(() => shop.page.evaluate(shown)).toBe("C");

  await step("ArrowRight");

  await expect.poll(() => shop.page.evaluate(shown)).toBe("A");

  await openBar();

  await step("ArrowRight");

  await expect.poll(() => shop.page.evaluate(shown)).toBe("B");

  expect(
    await shop.page.evaluate(`${buttonNamed("Variant: B")}.innerText`),
  ).toMatch(/← →$/u);

  await shop.page.call("Input.dispatchKeyEvent", {
    type: "rawKeyDown",
    code: "ArrowRight",
    key: "ArrowRight",
    modifiers: 1,
    autoRepeat: true,
  });

  expect(await shop.page.evaluate("location.search")).toBe(
    "?protomatic-variant=B",
  );

  await shop.page.press("Escape");

  await shop.page.evaluate("document.querySelector('input').focus()");

  await step("ArrowRight");

  expect(await shop.page.evaluate("location.search")).toBe(
    "?protomatic-variant=B",
  );

  await shop.page.evaluate(
    "document.activeElement.blur(); declare(['B']); window.kept = []",
  );

  await step("ArrowRight");

  expect(await shop.page.evaluate("window.kept")).toEqual([false]);
});

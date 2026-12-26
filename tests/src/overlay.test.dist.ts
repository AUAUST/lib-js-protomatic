import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { join } from "node:path";
import type { AddressInfo } from "node:net";

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  test,
  vi,
} from "vitest";

import { openBrowser } from "#tests/helpers/openBrowser.ts";
import { startProject } from "#tests/helpers/startProject.ts";

const shop = `<!doctype html>
<title>Shop</title>
<h1>Families</h1>
<ul></ul>
<p><a href="/away">Read more</a> <button disabled>Sold out</button></p>
<price-tag></price-tag>
<dialog><button>Close</button></dialog>
<script>
  window.reached = [];
  function draw(names) {
    document.querySelector("ul").innerHTML = names
      .map((name) => "<li><span>" + name + "</span> <button>Buy</button></li>")
      .join("");
  }
  draw(["Citadel", "Arzier", "Plasma"]);
  customElements.define("price-tag", class extends HTMLElement {
    connectedCallback() {
      this.attachShadow({ mode: "open" }).innerHTML = "<b>CHF 60</b>";
    }
  });
  for (const type of ["click", "keydown", "keyup", "pointerdown"]) {
    document.addEventListener(type, () => window.reached.push(type), type.startsWith("key"));
  }
</script>`;

let browser: Awaited<ReturnType<typeof openBrowser>>;

let page: Awaited<ReturnType<typeof browser.openPage>>;

let project: Awaited<ReturnType<typeof startProject>>;

beforeAll(async () => {
  browser = await openBrowser();
});

afterAll(() => browser.close());

beforeEach(async () => {
  project = await startProject({
    page: shop,
    server: {
      cors: {},
    },
  });

  page = await browser.openPage();
});

afterEach(async () => {
  await page.close();

  await project.stop();
});

function buttonNamed(name: string): string {
  return `[...document.querySelector('protomatic-layer').shadowRoot.querySelectorAll('button')].find((button) => button.textContent === '${name}')`;
}

const layer = "document.querySelector('protomatic-layer')";

const status = `${layer}?.shadowRoot.querySelector('.count')?.textContent`;

const outline = `[...${layer}.shadowRoot.querySelectorAll('.outline')].find((box) => !box.hidden)`;

const outlined = `${outline}?.textContent`;

function field(name: string): string {
  return `[...${layer}.shadowRoot.querySelectorAll('.editor:not([hidden]) label')].find((label) => label.textContent === '${name}')?.querySelector('textarea')`;
}

const editor = `${layer}.shadowRoot.querySelector('.editor:not([hidden])')`;

async function readComments() {
  const file = await readFile(join(project.folder, "comments.json"), "utf-8");

  return JSON.parse(file).comments;
}

async function comment(element: string, text: string): Promise<void> {
  await page.click(buttonNamed("Comment"));

  await page.click(element);

  await page.call("Input.insertText", { text });
}

async function redraw(names: readonly string[]): Promise<void> {
  await page.evaluate(`draw(${JSON.stringify(names)})`);
}

async function open(address: string): Promise<void> {
  await page.call("Page.navigate", { url: address });

  await vi.waitFor(async () => {
    expect(await page.evaluate(status)).toBe("0 comments");
  });
}

async function send(): Promise<void> {
  await page.click(buttonNamed("Send"));

  await vi.waitFor(async () => {
    expect(await page.evaluate(`${buttonNamed("Sent")} !== undefined`)).toBe(
      true,
    );
  });

  expect(
    JSON.parse(await readFile(join(project.folder, "sent.json"), "utf-8")),
  ).toHaveProperty("at");
}

test("a page Vite serves holds the layer once and sends", async () => {
  await open(project.address);

  expect(
    await page.evaluate("document.querySelectorAll('protomatic-layer').length"),
  ).toBe(1);

  await send();
});

test("the layer outlives a replaced body and works inside a modal dialog", async () => {
  await open(project.address);

  await page.evaluate(`(() => {
    const body = document.createElement("body");
    body.innerHTML = "<dialog style='transform: scale(.5)'>Open</dialog>";
    document.body.replaceWith(body);
    body.querySelector("dialog").showModal();
  })()`);

  await send();

  expect(await page.evaluate("window.reached")).toEqual([]);

  await page.evaluate(`document.querySelector("dialog").remove()`);

  expect(await page.evaluate(`${layer}.parentElement.localName`)).toBe("html");
});

test("a page from another origin loads the layer with Vite's client", async () => {
  const pages = createServer((_, response) => {
    response.setHeader("Content-Type", "text/html");

    response.end(
      `<!doctype html><style>:not(html) { display: none !important }</style><script type="module" src="${project.address}@vite/client"></script>`,
    );
  });

  await new Promise<void>((resolve) => {
    pages.listen(0, resolve);
  });

  const { port } = pages.address() as AddressInfo;

  await open(`http://localhost:${port}/`);

  await send();

  pages.closeAllConnections();
  pages.close();
});

test("an element is picked by pointer, whatever it is, without the page reacting", async () => {
  await open(project.address);

  for (const [element, name] of [
    ["document.querySelector('a')", "a “Read more”"],
    ["document.querySelector('p button')", "button “Sold out”"],
    [
      "document.querySelector('price-tag').shadowRoot.querySelector('b')",
      "b “CHF 60”",
    ],
  ] as const) {
    await page.click(buttonNamed("Comment"));

    await page.click(element);

    expect(await page.evaluate(outlined)).toBe(name);
  }

  expect(await page.evaluate("location.pathname")).toBe("/");
  expect(await page.evaluate("window.reached")).toEqual([]);
});

test("keys pick, and Escape leaves the page's dialog open", async () => {
  await open(project.address);

  await page.evaluate("document.querySelector('dialog').showModal()");

  await page.press("KeyC", { key: "ç", alt: true });

  await page.point("document.querySelector('dialog button')");

  expect(await page.evaluate(outlined)).toBe("button “Close”");

  await page.press("ArrowUp");

  await page.press("Enter");

  expect(await page.evaluate(outlined)).toBe("dialog “Close”");

  await page.press("KeyC", { key: "ç", alt: true });

  await page.press("Escape");

  expect(await page.evaluate("document.querySelector('dialog').open")).toBe(
    true,
  );

  expect(await page.evaluate("window.reached")).toEqual([]);
});

test("a first tap selects and a second one picks", async () => {
  await open(project.address);

  await page.click(buttonNamed("Comment"));

  await page.tap("document.querySelector('a')");

  expect(
    await page.evaluate(`${buttonNamed("Cancel")}.checkVisibility()`),
  ).toBe(true);

  await page.tap("document.querySelector('a')");

  expect(
    await page.evaluate(`${buttonNamed("Cancel")}.checkVisibility()`),
  ).toBe(false);

  expect(await page.evaluate(outlined)).toBe("a “Read more”");
});

test("a picked element is found again after a redraw, and never mistaken for its likes", async () => {
  const row = `(${outline}) && [...document.querySelectorAll("li")].find((row) => Math.abs(row.querySelector("button").getBoundingClientRect().top - ${outline}.getBoundingClientRect().top) < 1)?.textContent`;

  await open(project.address);

  await page.click(buttonNamed("Comment"));

  await page.click("document.querySelectorAll('li button')[1]");

  await redraw(["Plasma", "Citadel", "Arzier"]);

  await vi.waitFor(async () => {
    expect(await page.evaluate(row)).toBe("Arzier Buy");
  });

  await redraw(["Plasma", "Citadel"]);

  await vi.waitFor(async () => {
    expect(await page.evaluate(outlined)).toBeUndefined();
  });
});

test("a comment is kept as a draft until closed, then reopened, changed and removed", async () => {
  await open(project.address);

  await comment("document.querySelector('a')", "Too quiet");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        page: "/",
        confident: "Too quiet",
        draft: true,
        element: {
          tag: "a",
          text: "Read more",
          heading: "Families",
        },
      },
    ]);
  });

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([{ draft: false }]);
  });

  await page.click(buttonNamed("Comment"));

  await page.click("document.querySelector('a')");

  expect(await page.evaluate(`${field("Confident")}.value`)).toBe("Too quiet");

  await page.evaluate(`${field("Unsure")}.focus()`);

  await page.call("Input.insertText", { text: "Or a button?" });

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(await readComments()).toMatchObject([
      {
        confident: "Too quiet",
        unsure: "Or a button?",
        draft: false,
      },
    ]);
  });

  await page.click(`${layer}.shadowRoot.querySelector('.mark')`);

  await page.click(buttonNamed("Delete"));

  await vi.waitFor(async () => {
    expect(await readComments()).toEqual([]);
  });
});

test("an open comment comes back after a reload, and one whose element is gone stays listed", async () => {
  await open(project.address);

  await comment("document.querySelectorAll('li button')[1]", "Which one?");

  await page.call("Page.reload");

  await vi.waitFor(async () => {
    expect(await page.evaluate(`${field("Confident")}?.value`)).toBe(
      "Which one?",
    );
  });

  await page.press("Escape");

  await redraw(["Citadel"]);

  await page.click(`${layer}.shadowRoot.querySelector('.count')`);

  await vi.waitFor(async () => {
    expect(
      await page.evaluate(
        `${layer}.shadowRoot.querySelector('.list').textContent`,
      ),
    ).toContain("Which one?element gone");
  });
});

test("Send saves first, and refuses while the server does not", async () => {
  const path = join(project.folder, "comments.json");

  await open(project.address);

  await mkdir(project.folder, { recursive: true });

  await writeFile(path, "{ broken");

  await comment("document.querySelector('h1')", "Good");

  await page.click(buttonNamed("Send"));

  await vi.waitFor(async () => {
    expect(
      await page.evaluate(
        `${buttonNamed("Not sent, try again")} !== undefined`,
      ),
    ).toBe(true);
  });

  expect(await page.evaluate(`${editor} === null`)).toBe(true);

  await expect(readFile(join(project.folder, "sent.json"))).rejects.toThrow(
    "ENOENT",
  );

  await rm(path);

  await page.click(buttonNamed("Not sent, try again"));

  await vi.waitFor(async () => {
    expect(
      await readFile(join(project.folder, "sent.json"), "utf-8"),
    ).toContain("at");
  });

  expect(await readComments()).toMatchObject([
    { confident: "Good", draft: false },
  ]);
});

test("a comment holds the state it was left in, with what the project adds to it", async () => {
  await open(project.address);

  await page.evaluate(`(() => {
    window.step = 1;
    window.protomatic = {
      session: () => ({ persona: "Vera" }),
      visit: async () => ({ template: "product" }),
      comment: () => {
        if (window.step === 3) throw new Error("No cart");
        return { step: window.step };
      },
    };
  })()`);

  await comment("document.querySelector('h1')", "One");

  await page.press("Escape");

  await page.evaluate(
    "window.step = 2; document.querySelector('dialog').show()",
  );

  await comment("document.querySelector('a')", "Two");

  await page.press("Escape");

  await page.evaluate("window.step = 3");

  await comment("document.querySelector('ul')", "Three");

  await page.press("Escape");

  await vi.waitFor(async () => {
    expect(
      JSON.parse(
        await readFile(join(project.folder, "comments.json"), "utf-8"),
      ),
    ).toMatchObject({
      sessions: [
        {
          browser: expect.stringContaining("Chrome"),
          facts: { persona: "Vera" },
        },
      ],
      visits: [
        {
          address: project.address,
          title: "Shop",
          code: null,
          facts: { template: "product" },
        },
      ],
      comments: [
        {
          confident: "One",
          dialog: null,
          facts: { step: 1 },
        },
        {
          confident: "Two",
          dialog: "dialog “Close”",
          facts: { step: 2 },
        },
        {
          confident: "Three",
          facts: null,
        },
      ],
    });
  });
});

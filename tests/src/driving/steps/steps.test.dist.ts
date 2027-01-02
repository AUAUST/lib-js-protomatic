import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, onTestFinished, test, vi } from "vitest";
import type { Plugin } from "vite";

import { includes, raw, split } from "@auaust/toolkit/string";

import { closingLimit, shopPage, status } from "#tests/constants.ts";
import { runIn } from "#tests/helpers/runIn.ts";
import { said } from "#tests/helpers/said.ts";
import { useShop } from "#tests/helpers/useShop.ts";

const shop = useShop();

const {
  comment,
  open,
  send,
  readComments,
  checkEdit,
  waitForSend,
  printOpen,
} = shop;

test(
  "a commented step is reached again in the agent's browser, its state kept out of the comments",
  { timeout: 30_000 },
  async () => {
    await writeFile(
      join(shop.project.root, "flow.html"),
      `<!doctype html><title>Flow</title><main></main><script>
      const [{ type }] = performance.getEntriesByType("navigation");
      if (type !== "reload") sessionStorage.removeItem("step");
      const step = () => sessionStorage.getItem("step") ?? "0";
      const draw = () => { document.querySelector("main").innerHTML = "<p>Step " + step() + "</p><button>Next</button>"; };
      addEventListener("click", ({ target }) => { if (target.localName === "button") { sessionStorage.setItem("step", Number(step()) + 1); draw(); } });
      draw();
    </script>`,
    );

    const address = new URL("flow.html?plan=a#sum", shop.project.address).href;

    await open(address);

    await shop.page.evaluate(`(() => {
      localStorage.setItem("secret", "kept-apart");
      localStorage.setItem("shop.auth.42", "never-kept");
      sessionStorage.setItem("token", "never-kept");
    })()`);

    await shop.page.click("document.querySelector('button')");

    await shop.page.click("document.querySelector('button')");

    await comment("document.querySelector('p')", "Too small");

    await vi.waitFor(async () => {
      expect(await shop.page.evaluate(status)).toBe("1 comment");
    });

    await send();

    const [{ id, window: size }] = await readComments();

    const { states } = JSON.parse(
      await readFile(join(shop.project.folder, "sources.json"), "utf-8"),
    );

    const kept = join(states, `${id}.json`);

    await vi.waitFor(async () => {
      expect((await stat(kept)).mode & 0o077).toBe(0);
    });

    expect(
      await readFile(join(shop.project.folder, "comments.json"), "utf-8"),
    ).not.toContain("kept-apart");

    expect(JSON.parse(await readFile(kept, "utf-8"))).toMatchObject({
      session: { step: "2" },
      local: { secret: "kept-apart" },
      leftOut: ["token", "shop.auth.42"],
    });

    expect(await readFile(kept, "utf-8")).not.toContain("never-kept");

    const without = "without the storage the project keeps private (token, shop.auth.42)";

    expect((await printOpen()).stdout).toContain(without);

    await waitForSend();

    await shop.page.call("Page.navigate", { url: "about:blank" });

    expect((await checkEdit()).stdout).toContain(without);

    expect(
      (await fetch(new URL(`/@fs${kept}`, shop.project.address))).status,
    ).toBe(403);

    const folder = await mkdtemp(join(tmpdir(), "protomatic-agent-"));

    const protomatic = runIn(folder);

    async function readStep(): Promise<unknown> {
      const { stdout } = await protomatic(
        "browser",
        "-s=steps",
        "--raw",
        "eval",
        "() => [document.querySelector('p').textContent, location.href, localStorage.getItem('secret'), innerWidth, document.querySelector('protomatic-layer')]",
      );

      return JSON.parse(stdout);
    }

    onTestFinished(async () => {
      await protomatic("browser", "-s=steps", "close");

      await rm(folder, { recursive: true });
    }, closingLimit);

    expect(
      (await protomatic("step", shop.project.folder, id, "-s=steps")).stdout,
    ).toContain(without);

    const reached = ["Step 2", address, "kept-apart", size.width, null];

    expect(await readStep()).toEqual(reached);

    await protomatic("browser", "-s=steps", "click", "button");

    await protomatic("step", shop.project.folder, id, "-s=steps");

    expect(await readStep()).toEqual(reached);

    await rm(kept);

    const {
      stdout,
    } = await protomatic("step", shop.project.folder, id, "-s=steps");

    expect(stdout).toContain(`The state of ${id} is missing`);

    expect(await readStep()).toEqual([
      "Step 0",
      address,
      null,
      size.width,
      null,
    ]);
  },
);

test(
  "a step reopening on another page says so, and one whose address the page rewrites does not",
  { timeout: 60_000 },
  async () => {
    const askSignIn: Plugin = {
      name: "ask-sign-in",
      configureServer({ middlewares }) {
        middlewares.use("/held.png", (_, response) => {
          setTimeout(() => response.writeHead(404).end(), 1000);
        });

        middlewares.use("/account.html", (request, response, next) => {
          if (includes(request.headers.cookie ?? "", "customer=")) {
            next();
          } else {
            response.writeHead(302, { location: "/login.html" }).end();
          }
        });
      },
    };

    function leaveFor(address: string): string {
      return `{ document.querySelector("h1")?.remove(); setTimeout(() => location.replace("${address}"), 200); }`;
    }

    function guarded(leave: string): string {
      return `<!doctype html><title>Guarded</title><h1>Orders</h1><script>if (!document.cookie.includes("customer=")) ${leave}</script>`;
    }

    await shop.restart({
      page: shopPage,
      files: {
        "account.html": "<!doctype html><title>Account</title><h1>Orders</h1>",
        "late.html": guarded(leaveFor("/hop.html")),
        "hop.html": `<!doctype html><title>Hop</title><script>${leaveFor("/login.html")}</script>`,
        "loading.html": `${guarded(leaveFor("/login.html"))}<img src="/held.png">`,
        "routed.html": guarded("history.replaceState(null, '', '/sign-in')"),
        "login.html": "<!doctype html><title>Sign in</title><p>Email</p>",
      },
      server: {
        cors: {},
      },
      before: askSignIn,
    });

    await shop.page.call("Page.navigate", { url: shop.project.address });

    await expect.poll(() => shop.page.evaluate(status)).toBe("0 comments");

    await shop.page.evaluate("document.cookie = 'customer=42'");

    for (const name of ["account", "late", "loading", "routed"]) {
      const url = new URL(`${name}.html`, shop.project.address).href;

      await shop.page.call("Page.navigate", { url });

      await expect
        .poll(() => shop.page.evaluate(`location.href + ' ' + ${status}`))
        .toMatch(new RegExp(raw`${name}\.html \d comments?$`, "u"));

      await comment("document.querySelector('h1')", name);

      await shop.page.press("Escape");

      await vi.waitFor(async () => {
        expect((await readComments()).at(-1)).toMatchObject({
          entries: [said("Confident", name)],
          draft: false,
        });
      });
    }

    await send();

    await waitForSend();

    await shop.page.call("Page.navigate", { url: "about:blank" });

    const login = `${new URL("login.html", shop.project.address).href} (“Sign in”)`;

    const signIn = `${new URL("sign-in", shop.project.address).href} (“Guarded”)`;

    const { stdout } = await checkEdit();

    expect(split(stdout, "reopens on another page")).toHaveLength(4);

    expect(split(stdout, login)).toHaveLength(4);

    expect(stdout).toContain(`which the page then made ${signIn}`);

    expect(stdout).not.toContain("does not show there now");

    const ids = (await readComments()).map(({ id }: { id: string }) => id);

    const folder = await mkdtemp(join(tmpdir(), "protomatic-agent-"));

    const protomatic = runIn(folder);

    onTestFinished(async () => {
      await protomatic("browser", "-s=elsewhere", "close");

      await rm(folder, { recursive: true });
    }, closingLimit);

    const told: string[] = [];

    for (const id of ids) {
      const step = await protomatic(
        "step",
        shop.project.folder,
        id,
        "-s=elsewhere",
      );

      told.push(step.stdout);
    }

    expect(told).toEqual([
      expect.stringContaining(`reopens on another page: ${login}`),
      expect.stringContaining(`reopens on another page: ${login}`),
      expect.stringContaining(`reopens on another page: ${login}`),
      expect.stringMatching(
        /^On the step of .+\nThe page then made its address \S+sign-in /u,
      ),
    ]);
  },
);

test(
  "a password asked at the address of a step is told as doubtful, and the page itself as the step",
  { timeout: 30_000 },
  async () => {
    let isAsking = false;

    const askPassword: Plugin = {
      name: "ask-password",
      configureServer({ middlewares }) {
        middlewares.use("/shop.html", (_, response, next) => {
          if (isAsking) {
            response
              .writeHead(200, { "content-type": "text/html" })
              .end("<!doctype html><title>Shop</title><p>Password</p>");
          } else {
            next();
          }
        });
      },
    };

    await shop.restart({
      page: shopPage,
      files: {
        "shop.html": "<!doctype html><title>Shop</title><main><h1>Orders</h1></main>",
      },
      before: askPassword,
    });

    const address = new URL("shop.html", shop.project.address).href;

    await open(address);

    await comment("document.querySelector('h1')", "Too small");

    await send();

    const [{ id }] = await readComments();

    const folder = await mkdtemp(join(tmpdir(), "protomatic-agent-"));

    const protomatic = runIn(folder);

    onTestFinished(async () => {
      await protomatic("browser", "-s=asked", "close");

      await rm(folder, { recursive: true });
    }, closingLimit);

    async function openStep(): Promise<string> {
      const {
        stdout,
      } = await protomatic("step", shop.project.folder, id, "-s=asked");

      return stdout;
    }

    expect(await openStep()).toContain(`On the step of ${id}`);

    isAsking = true;

    const told = await openStep();

    expect(told).toContain(`The page at ${address} may not be the step of`);
    expect(told).toContain("`protomatic check` measures the page");
    expect(told).not.toContain("On the step of");
  },
);

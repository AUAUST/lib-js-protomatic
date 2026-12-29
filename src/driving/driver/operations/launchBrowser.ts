import type { BrowserType } from "playwright-core";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createToolLoader } from "#driving/driver/operations/createToolLoader.ts";
import { loadBrowserTool } from "#driving/driver/operations/loadBrowserTool.ts";
import { composeScope, readInjected } from "#foundation/injections";
import type { OwnBrowser } from "#driving/driver/apis";

/**
 * Starts out of sight the browser `protomatic browser` would open, with the
 * project's configuration and scripts.
 *
 * @throws {Error} When it is not installed or does not start.
 */
export async function launchBrowser(): Promise<OwnBrowser> {
  const {
    browser: config,
  } = await loadBrowserTool().resolveCLIConfigForCLI("", "default", {});

  const playwright: Readonly<
    Record<"chromium" | "firefox" | "webkit", BrowserType>
  > = createToolLoader()("playwright-core");

  const type = playwright[config.browserName ?? "chromium"];

  const server = await type.launchServer({
    ...config.launchOptions,
    headless: true,
  });

  const [browser, mark] = await awaitAll([
    type.connect(server.wsEndpoint()),
    readInjected("markDriven"),
  ]).catch(async (error: unknown) => {
    await server.kill();

    throw error;
  });

  // @debt the project's `initPage` modules are not called, so a page needing them opens without
  async function openContext(scripts: readonly string[]) {
    const context = await browser.newContext(config.contextOptions);

    await awaitAll([
      ...map(config.initScript ?? [], (path) => {
        return context.addInitScript({ path });
      }),
      ...map([mark, ...scripts], (script) => {
        return context.addInitScript(composeScope(script));
      }),
    ]);

    return context;
  }

  return { openContext, kill: () => server.kill() };
}

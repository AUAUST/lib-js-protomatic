import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";

import { openingLimit, shopPage, shopStyles } from "#tests/constants.ts";
import { createCommands } from "#tests/helpers/createCommands.ts";
import { createGestures } from "#tests/helpers/createGestures.ts";
import { openBrowser } from "#tests/helpers/openBrowser.ts";
import { startProject } from "#tests/helpers/startProject.ts";

/**
 * Opens a browser for the tests of a file, then a project and a page for each.
 */
export function useShop() {
  let browser: Awaited<ReturnType<typeof openBrowser>>;

  let page: Awaited<ReturnType<typeof browser.openPage>>;

  let project: Awaited<ReturnType<typeof startProject>>;

  beforeAll(async () => {
    browser = await openBrowser();
  }, openingLimit);

  afterAll(() => browser.close());

  beforeEach(async () => {
    project = await startProject({
      page: shopPage,
      privateStorage: ["token", "shop.auth.*"],
      files: {
        "shop.css": shopStyles,
      },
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

  return {
    get page() {
      return page;
    },
    get project() {
      return project;
    },
    addresses: () => browser.addresses(),
    /**
     * Opens another page beside that of the test, which the test closes.
     */
    openPage: () => browser.openPage(),
    /**
     * Replaces the project of the test by one of its own.
     */
    async restart(options: Parameters<typeof startProject>[0]): Promise<void> {
      await project.stop();

      project = await startProject(options);
    },
    ...createGestures(
      () => page,
      () => project.folder,
    ),
    ...createCommands(() => project.folder),
  };
}

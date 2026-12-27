/**
 * Has each context a session's code creates run the script too, then calls the
 * project's own modules, as the browser tool does.
 */
export function composeInitPage(
  script: string,
  pages: readonly string[],
): string {
  return `const extended = new WeakSet();
const pages = ${JSON.stringify(pages)};
exports.default = async ({ page }) => {
  const browser = page.context().browser();
  if (browser && !extended.has(browser)) {
    const newContext = browser.newContext;
    extended.add(browser);
    browser.newContext = async function (...parameters) {
      const context = await newContext.apply(this, parameters);
      await context.addInitScript({ path: ${JSON.stringify(script)} });
      return context;
    };
  }
  for (const path of pages) {
    await require(path).default({ page });
  }
};
`;
}

/**
 * The global a page holds when an agent drives it, which keeps the layer away.
 */
export const drivenKey = "protomaticDriven";

/**
 * What the command tells an agent before the commands themselves.
 */
export const guide = `protomatic - the browser an agent opens, reads, presses and photographs

Begin, from the project's directory:
  pnpm exec protomatic open <url>            open a page in the installed Chrome
  pnpm exec protomatic resize 390 844        give it the size of a phone
  pnpm exec protomatic snapshot              read it, a ref beside each element
  pnpm exec protomatic click <ref>           press an element
  pnpm exec protomatic screenshot            photograph it
  pnpm exec protomatic console error         read what failed
  pnpm exec protomatic close                 close the browser

Agents at work at once each pass a name of their own, -s=<session>, to every command.
Files go to .playwright-cli/, which git ignores.
The comment layer stays out of each page opened. After \`attach\`, \`reload\` the page.
Each command below, written \`playwright-cli\`, runs as \`protomatic\`.
`;

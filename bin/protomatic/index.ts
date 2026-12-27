import { command, forwardingCommand } from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

const guide = [
  "Begin, from the project's directory, with `pnpm exec protomatic browser open <url>`.",
  "Then, each after `pnpm exec protomatic browser`: `snapshot` reads the page, a ref beside each element; `click <ref>` presses one; `resize 390 844` gives the page the size of a phone; `screenshot` photographs it; `console error` reads what failed; `close` ends.",
  "`browser --help` lists every command, each written `playwright-cli` there.",
  "Agents at work at once each pass a name of their own, `-s=<session>`, to every command.",
  "Files go to `.playwright-cli/`, which git ignores.",
  "The comment layer stays out of each page opened; after `attach`, `reload` the page.",
].join(" ");

const browser = forwardingCommand({
  name: "browser",
  description: "Open, read, press and photograph a page in the installed Chrome, by any command of playwright-cli.",
  async action() {
    const { driveBrowser } = await import("#driver");

    return driveBrowser;
  },
});

export const protomatic = command({
  name: "protomatic",
  description: "Design interfaces with agents: the browser an agent looks at the pages with.",
  annotations: [helpNotes({ after: guide })],
  subcommands: [browser],
});

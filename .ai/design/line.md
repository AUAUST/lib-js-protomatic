# Protomatic

A generic tool to design interfaces with agents, from nothing at all to a tuned website. The name stands for "prototype automation". Interscript is its first consumer. This file draws the line between both.

Decided by the user: "we likely want that design layer in a domain of its own. I was planning on adding this tool to help designing UI under the name "protomatic" ("prototype automation"): we can maybe start this work here, as the first self-consumer of it."

## The test

**Would a project selling something else, on another stack, use it unchanged?** Yes: protomatic's. No: the project's.

- Premise: the parts already written pass or fail this test cleanly, so the line needs no judgment per case.

## The line

| Part                | Protomatic                                                                                            | Interscript                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Method              | The `/designer` skill, carrying the current way of working, and its log, the [recipe](recipe.md)      | What a round taught about the license, in the brief                     |
| Early flow          | The form a flow takes before any interface: questions in order, one case in full, others as stress    | The license's questions                                                 |
| Map of the whole    | Its columns: surface, question to answer, depth, largest thing open                                   | The license's surfaces                                                  |
| Test cases          | How a persona is told, as a life and never as answers, and that content varies as much as people      | Vera, Lou, Mira and the others; Citadel, Arzier, Plasma, Plasma Display |
| Sketch strip        | Switching persona, content, page and rival design; the persona's story; restart                       | The lists filling it                                                    |
| Comment layer       | Picking an element, the three texts by certainty, the manifest, drafts, `Send`, the store of comments | Nothing                                                                 |
| Loading in a site   | A development-only Vite plugin, and a script tag for a page with no build                             | The line in `theme/vite.config.ts` naming it                            |
| What a comment adds | A hook through which a project adds facts of its own to a comment                                     | The open step, the license draft, the cart, the template                |
| Frame of the site   | Nothing yet: copying a site's look by hand is what designing in the real site replaces                | `site/` and its copy script, until the surfaces have moved              |
| Logic and checks    | Nothing: a sketch's logic is its project's                                                            | Prices, headcount, ranges, `check.js`                                   |

## Decisions

- **It starts with what a round has already proved**: the comment layer and the skill. The strip follows when a second subject needs it, the flow form when a new design starts from nothing.
  - Premise: early components freeze guesses, by the recipe; the strip has one user, and the flow form was used once.
- **Its code never ships to a site's visitors.** The plugin runs in the development server only.
  - Premise: a build then cannot contain it.
- **Comments and briefs stay in the project designed**, never in protomatic.
  - Premise: they hold the project's private content, and the project's agents act on them.
- **The comment layer assumes no framework.**
  - Premise: the store is mostly Liquid with some Preact, so a layer reading React's tree would see little of it.

- **Its home is a repository of its own**, `AUAUST/lib-js-protomatic`, beside the other libraries, at `libraries/javascript/protomatic`.
  - Premise: a tool unrelated to selling typefaces is outside the store's Compass, and a second project could not use it from there.

- **The skill reaches a project through metalbrain**: the package carries it as an extension's instruction, and the project adds it by name.
  - Premise: the project then tracks the skill and sync keeps it current, under the name `/designer`; pnpm's own route renames it.
- **One package holds the layer and the plugin**: the plugin is the entry, the layer a script of its own, built apart for the browser.
  - Premise: engrenage gives a build one runtime, and this shape was built and tested in a throwaway copy.
- **The recipe lives here**, in `.ai/design/recipe.md`, as the skill's log: evidence, statuses and failures, never needed to run a round.
  - Premise: the approach serves other projects, and a lesson read only in the log came too late to the round it applied to.

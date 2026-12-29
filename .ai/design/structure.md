# Structure to grow in

Basis: `.ai/reports/structure-analyser.md`, judged at `e961428`; the tree was not tried against lint.

## Target

```
src (namespace)      dirs: shared, src, browser, injected
├─ shared/           What the page and the server agree on. Isomorphic; imports none of the others.
│  ├─ notes          The format of a comment, whatever version saved it
│  └─ exchange       Routes, events, globals and the types they carry
├─ src/              The server, the commands and the instructions. Node.
│  ├─ foundation     calls, code, injections, printing (print, quote, shortenPath, writeMoment)
│  ├─ project        scales, sources: what the project wrote
│  ├─ records        comments, states: what is kept
│  ├─ driving        driver, steps: the agent's browser
│  ├─ reporting      reports, remarks, checks: what an agent is told
│  ├─ serving        requests, plugin: what a development server runs
│  └─ agents         What is contributed to agents
├─ browser/          The layer, one script. Imports shared alone.
│  ├─ page           host, elements, sources, visits, tracking, measures: read the page, draw nothing
│  ├─ interface      dom, placing, outline, menus, picker: drawn parts knowing no comment
│  ├─ authoring      client, comments, attachments, texts, reactions, editor, writing: what the author writes
│  ├─ features       bar, commenting, list, marks, remarks, controls: what the author does
│  └─ layer          Composes them
└─ injected/         Scripts run outside the process, each built alone. Import shared and browser/page.
```

Layers run from top to bottom in each directory.

## Decisions

- **`shared/` is added**, not only lint over the existing directories: the page imports the inside of server domains, and the routes are written once on each side, so a renamed one fails only in a real browser.
- **One package**, not one each for the layer, server and skill: they have the same consumers and release together, and separate versions of page and server would have to be matched.
- **First release: 0.1.0**, by one `minor` changeset replacing the pending ones: all are `patch`, giving 0.0.1, whose `^` range accepts no later version, and several tell fixes to things never released.
- **`./injected/*.js` leaves the public entries**, provided the packed package still finds its scripts: only the package reads them.
- **`ProjectFacts` becomes `ProjectDeclaration`**: personas and actions are declared beside its three keys and are no facts.
- **Strict: the keys of unsent comments keep their values.** `protomatic:<address>:<id>` in `localStorage`, the address holding `@protomatic/`, and `tool/` for remarks: changing either loses comments not yet sent.

- **The model of its configuration is the Interscript shop's `.config/engrenage.ts`**, in `/Users/aurianaubert/Developer/AUAUST/clients/INTSCR/web/shopify.interscript.ch`: one environment per runtime, each with its own `execution`, under one `src` whose `layers` are `["src", "*"]` and `relation` is `isolated`, all linted. Premise: it already covers more runtimes than Protomatic has.

## Order

Issue 1 of the repository holds it, in its Roadmap. The structure, the upgrade and the checks come before any capability. Premise: what follows is then built once, in its final place. Decided by the user: "The project restructuring into namespaces, engrenage and metalbrain update and anything that touches code quality and checks must come upfront so the rest builds cleanly."

## Release

- The repository stays public, its tracked files naming a client included. Decided by the user: "Public is fine", answering "Should the Protomatic repository become private before the next push?"
- In the user's hands: npm's trusted publisher for `@auaust/protomatic`, repository `AUAUST/lib-js-protomatic`, workflow `publish.yml`.

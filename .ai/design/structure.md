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
- **The namespaces of `src/` and `browser/` come last**: they are internal, and checks update every dependent.
- **First release: 0.1.0**, by one `minor` changeset replacing the pending ones: all are `patch`, giving 0.0.1, whose `^` range accepts no later version, and several tell fixes to things never released.
- **`./injected/*.js` leaves the public entries**, provided the packed package still finds its scripts: only the package reads them.
- **`ProjectFacts` becomes `ProjectDeclaration`**: personas and actions are declared beside its three keys and are no facts.
- **Strict: the keys of unsent comments keep their values.** `protomatic:<address>:<id>` in `localStorage`, the address holding `@protomatic/`, and `tool/` for remarks: changing either loses comments not yet sent.

- **The model of its configuration is the Interscript shop's `.config/engrenage.ts`**, in `/Users/aurianaubert/Developer/AUAUST/clients/INTSCR/web/shopify.interscript.ch`: one environment per runtime, each with its own `execution`, under one `src` whose `layers` are `["src", "*"]` and `relation` is `isolated`, all linted. Premise: it already covers more runtimes than Protomatic has.

## Order

1. The menus of `layer.md`.
2. `browser/` and `injected/` under `src.dirs`, linted and mapped.
3. `shared/`, routes stated once, a malformed body answered 400 on every route.
4. What a comment holds of the machine and of the person signed in, then the live loop (`rounds.md`). Before personas: quick iterations are where the user expects most of the gain.
5. Personas and actions (`layer.md` › Next), landing on what 2 and 3 set.
6. Upgrade of engrenage and metalbrain, `publish.yml` created by `pnpm engrenage init`.
7. Public entries closed, one changeset, the packed package tried in an empty project: before 0.1.0.
8. `printing`, then the namespaces of `src/` and `browser/`: may follow the release.

## Release

- The repository stays public, its tracked files naming a client included. Decided by the user: "Public is fine", answering "Should the Protomatic repository become private before the next push?"
- In the user's hands: npm's trusted publisher for `@auaust/protomatic`, repository `AUAUST/lib-js-protomatic`, workflow `publish.yml`.

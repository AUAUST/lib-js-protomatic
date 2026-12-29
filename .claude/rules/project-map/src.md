---
paths:
  - src/**
  - contract/**
---

# Project map: src

```
src  contract < *  [isolated]  The package: what page and server agree on; the plugin, the browser an agent drives, and the instructions contributed to agents.
├─ src/  (global roles: constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json)
│  ├─ agents*  State the instructions the package contributes to the agents of a project listing it.
│  ├─ calls  Ask a running development server, from a command.
│  ├─ checks  Tell what an edit did: the errors it left, and what it changed on each step still commented.
│  ├─ code  Tell which version of its code a project runs.
│  ├─ comments  Keep the comments of a project, with the visits and sessions they were left in, in a folder it names.
│  ├─ driver  Run the browser an agent drives, the layer kept out of its pages.
│  ├─ files  Keep the JSON files of a folder, each written whole or not at all.
│  ├─ injections  Give the scripts run outside this process, as built, and call them with their data.
│  ├─ plugin  Load the layer in the pages a development server takes part in.
│  ├─ printing  Write what a command prints: its text, quotes, shortened paths and moments, within what an agent reads at once.
│  ├─ remarks  Keep what the author says of Protomatic itself apart from the comments on the design, and tell it to whoever maintains it.
│  ├─ reports  Tell an agent what a Send asks, each comment with the places to edit.
│  ├─ requests  Answer the requests of the layer, for the origins the development server allows.
│  ├─ scales  Tell the neighbours of a value on the scales a project declares.
│  ├─ sources  Find where a project writes an element of its pages: its words, its tags and its rules.
│  ├─ states  Keep the state of a page and the files it had loaded as each comment was left, out of the folder of the comments.
│  ├─ steps  Put the browser an agent drives on the step a comment was left on.
│  └─ tags  Count the tags of the comments sent, never what a comment says.
└─ contract/  (global roles: constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json)
   ├─ exchange  State what the page, its development server and the browser an agent drives ask and tell each other: routes, addresses, events, globals, their types, and how a selector is written.
   ├─ notes  Define what the author writes in the layer, on the design or on Protomatic, and read it whatever version of the layer saved it.
   └─ privacy  Say what a project keeps private, and leave the address parameters it names out of what is kept.
```

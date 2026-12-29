---
paths:
  - src/**
  - contract/**
  - page/**
---

# Project map: src

```
src  contract < *  [isolated]  The package: what page and server agree on, what runs in a page, the plugin, the browser an agent drives, and the instructions of agents.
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
├─ contract/  (global roles: constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json)
│  ├─ exchange  State what the page, its development server and the browser an agent drives ask and tell each other: routes, addresses, events, globals, their types, and how a selector is written.
│  ├─ notes  Define what the author writes in the layer, on the design or on Protomatic, and read it whatever version of the layer saved it.
│  └─ privacy  Say what a project keeps private, and leave the address parameters it names out of what is kept.
└─ page/  #page/…  (global roles: constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json)
   ├─ attachments  State what can be attached to what the author writes, whichever attachments the layer is given.
   ├─ bar  Hold at hand what the layer offers its author, whichever extensions it is given.
   ├─ client  Reach what is saved at the address the layer was given.
   ├─ commenting  Let the author comment on the design of the page and send, from the bar, the page and the list.
   ├─ comments  Hold what the author writes, in one store of the server each, losing nothing the server has not confirmed.
   ├─ controls  Offer in the bar the buttons a page marks as its author's tools, in place of the page.
   ├─ dom  Build the elements the layer is drawn with.
   ├─ editor  Let the author fill in what is attached to one note, beside the element it is on, if any.
   ├─ elements  Describe an element of the page so that it is found again after a redraw, a reload or a reordering.
   ├─ host  Keep the layer isolated from the page, above it and usable, whatever the page replaces or opens.
   ├─ layer  Compose the layer: what the author does on it, and what each part then shows.
   ├─ list  List every comment of the project, those whose element is gone included.
   ├─ marks  Mark the commented elements of the page, and open their comments.
   ├─ measures  Measure the commented elements of the page and what is around them, when the server asks.
   ├─ menus  Offer entries in a row whose nested menus open at once, by mouse, touch or keys.
   ├─ outline  Outline an element of the page and follow it as it moves.
   ├─ picker  Let the author choose an element of the page by pointer, keys or touch, without the page reacting.
   ├─ placing  Place a panel in view: beside what it concerns, or where the author moved it out of the way.
   ├─ privacy  Hold what the project keeps private in this page, for all that reads the page to leave it out.
   ├─ reactions  Attach reactions to an element in a few presses: good or bad, on a subject, for a precise point.
   ├─ remarks  Let the author say what they think of Protomatic itself from the bar, apart from the comments on the design.
   ├─ sources  Read from the page what tells where an element is written: its rules, its words and its box.
   ├─ tags  Offer the names a comment or a reaction can take, those of the project after the default ones, and take a new one.
   ├─ texts  Attach a written comment to an element, in three texts by how sure its author is.
   ├─ tracking  Know where in the page each comment stands, as the page changes.
   ├─ visits  Tell the state a comment is left in: the session of its author, the visit of the page, the moment, and what the project adds to each.
   └─ writing  Let the author write one thing at a time in a panel, kept as it is written and across a reload.
```

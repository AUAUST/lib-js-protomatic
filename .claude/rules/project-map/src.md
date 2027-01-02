---
paths:
  - src/**
  - contract/**
  - page/**
---

# Project map: src

```
src  contract < *  [isolated]  The package: what page and server agree on, what runs in a page, the plugin, the browser an agent drives, and the instructions of agents.
├─ src/  foundation < project < records < driving < reporting < serving < agents  (global roles: constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json)
│  ├─ agents*  State the instructions the package contributes to the agents of a project listing it.
│  ├─ driving/  #driving/…  Drive the browser of an agent.
│  │  ├─ driver  Run the browser an agent drives, the layer kept out of its pages.
│  │  └─ steps  Put the browser an agent drives on the step a comment was left on.
│  ├─ foundation/  #foundation/…  Serve every domain, knowing no comment of a project.
│  │  ├─ calls  Ask a running development server, from a command.
│  │  ├─ code  Tell which version of its code a project runs.
│  │  ├─ files  Keep the JSON files of a folder, each written whole or not at all.
│  │  ├─ injections  Give the scripts run outside this process, as built, and call them with their data.
│  │  └─ printing  Write what a command prints: its text, quotes, shortened paths and moments, within what an agent reads at once.
│  ├─ project/  #project/…  Find what the project itself wrote.
│  │  ├─ scales  Tell the neighbours of a value on the scales a project declares.
│  │  └─ sources  Find where a project writes an element of its pages: its words, its tags and its rules, and what else uses these.
│  ├─ records/  #records/…  Keep what is left on a project's pages.
│  │  ├─ comments  Keep the comments of a project, with the visits and sessions they were left in, in a folder it names.
│  │  ├─ states  Keep the state of a page and the files it had loaded as each comment was left, out of the folder of the comments.
│  │  └─ tags  Count the tags of the comments sent, never what a comment says.
│  ├─ reporting/  #reporting/…  Tell an agent what it is asked, and what its edits did.
│  │  ├─ checks  Tell what an edit did: the errors it left, and what it changed on each step still commented.
│  │  ├─ remarks  Keep what the author says of Protomatic itself apart from the comments on the design, and tell it to whoever maintains it.
│  │  └─ reports  Tell an agent what a Send asks, each comment with the places to edit.
│  └─ serving/  #serving/…  Run in a project's development server.
│     ├─ plugin  Load the layer in the pages a development server takes part in.
│     └─ requests  Answer the requests of the layer, for the origins the development server allows.
├─ contract/  (global roles: constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json)
│  ├─ exchange  State what the page, its development server and the browser an agent drives ask and tell each other: routes, addresses, events, globals, their types, and how a selector is written.
│  ├─ notes  Define what the author writes in the layer, on the design or on Protomatic, and read it whatever version of the layer saved it.
│  └─ privacy  Say what a project keeps private, and leave the address parameters it names out of what is kept.
└─ page/  #page/…  reading < interface < authoring < features < layer  (global roles: constants.ts *.d.ts *.config.ts .config/*.ts tsconfig.json tsconfig.*.json)
   ├─ authoring/  #page/authoring/…  Hold what the author writes, and where it stands.
   │  ├─ attachments  State what can be attached to what the author writes, whichever attachments the layer is given.
   │  ├─ client  Reach what is saved at the address the layer was given, or hold it in the page while an agent tries the layer.
   │  ├─ comments  Hold what the author writes, in one store of the server each, losing nothing the server has not confirmed.
   │  ├─ editor  Let the author fill in what is attached to one note, beside the element it is on, if any.
   │  ├─ entries  Let the author write what they say of an element, one entry at a time under what they mean by it, over the log of what was said.
   │  ├─ keeping  Tell where the texts of the author stay until the server has them: in their browser, or in the page alone while an agent tries the layer.
   │  ├─ reactions  Attach reactions to an element in a few presses: good or bad, on a subject, for a precise point.
   │  ├─ tags  Offer the names a comment or a reaction can take, those of the project after the default ones, and take a new one.
   │  ├─ tracking  Know where in the page each comment stands, as the page changes.
   │  ├─ verdicts  Attach the verdict of an author to what it settles: a variant, as a whole, or what an agent did for a comment, kept or dropped.
   │  ├─ visits  Tell the state a comment is left in: the session of its author, the visit of the page, the moment, and what the project adds to each.
   │  └─ writing  Let the author write one thing at a time in a panel, kept as it is written and across a reload.
   ├─ features/  #page/features/…  Offer what the author does in the layer.
   │  ├─ bar  Hold at hand what the layer offers its author, whichever extensions it is given.
   │  ├─ commenting  Let the author comment on the design of the page and send, from the bar, the page and the list.
   │  ├─ controls  Offer in the bar the buttons a page marks as its author's tools, in place of the page.
   │  ├─ list  List every comment of the project, those whose element is gone included.
   │  ├─ marks  Mark the commented elements of the page, and open their comments.
   │  ├─ remarks  Let the author say what they think of Protomatic itself from the bar, apart from the comments on the design.
   │  ├─ sharing  Let the open pages of a server act as the one page of their author, each telling the others what it does and holds.
   │  └─ trying  Let the author try the page as the personas, in the variants and by the actions its project declares.
   ├─ interface/  #page/interface/…  Draw parts that know no comment.
   │  ├─ dom  Build the elements the layer is drawn with.
   │  ├─ look  Hold the look the parts of the layer share, its glass, inks, fields and buttons, and lay it in the layer.
   │  ├─ menus  Offer entries in a row whose nested menus open at once, by mouse, touch or keys.
   │  ├─ outline  Outline elements of the page and follow them as they move.
   │  ├─ picker  Let the author choose an element of the page by pointer, keys or touch, without the page reacting.
   │  └─ placing  Place a panel in view: beside what it concerns, or where the author moved it out of the way; tell how the screen is held and pressed.
   ├─ layer  Compose the layer: what the author does on it, and what each part then shows.
   └─ reading/  #page/reading/…  Read the page, drawing nothing on it.
      ├─ elements  Describe an element of the page so that it is found again after a redraw, a reload or a reordering.
      ├─ host  Keep the layer isolated from the page, above it and usable, whatever the page replaces or opens.
      ├─ measures  Measure the commented elements of the page and what is around them, as each is picked and when the server asks.
      ├─ privacy  Hold what the project keeps private in this page, for all that reads the page to leave it out.
      └─ sources  Read from the page what tells where an element is written: its rules, its words and its box.
```

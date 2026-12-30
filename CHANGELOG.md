# @auaust/protomatic

## 0.1.1

### Patch Changes

- Add Code, a text beside Confident, Unsure and Later for what must change in the product's code; alone, it is passed on at the Send without ending `protomatic wait`, and `protomatic comments` keeps printing it (3c236b9fc)
- Add Good and Bad, with their subjects and points, to the choice shown once an element is picked for a text already written, the reaction chosen holding the text (3c236b9fc)
- Change the designer skill to leave Code texts to the end of the round, its `/shape` prompt then giving the ids of their comments, and to keep a prototype until each is reviewed (3c236b9fc)
- Change `protomatic` run without a command at a person's terminal to open a list of its commands, to search, fill in and run, instead of failing with help; an agent, CI or a pipe still gets the failure (cb54aabac)
- Change `protomatic --help` for a person to print the notes of a command under a `notes` heading, after the commands (cb54aabac)
- Fix the layer appearing in the PDFs and prints of a page (93dda527b)
- Fix the layer losing its presses over the drag regions of a desktop app's window (93dda527b)

## 0.1.0

### Minor Changes

- Change! the empty placeholder that 0.0.0 was to the package itself, on Node 24 or later (a9e434729)
  - Migrate: Depend on `^0.1.0`: a range on `0.0.0` never reaches it
- Add the `protomatic` Vite plugin, loading in every page of a development server a layer where the author comments on the page, and saving the comments in a folder of the project; a build never holds it (a9e434729)
- Add the layer to a page with no build, from the development server's `/@protomatic/overlay.js` (a9e434729)
- Add comments on any element or on the whole page, in texts and in reactions, good or bad, with tags of the project's own, each kept in the page until the server confirms it (a9e434729)
- Add writing a comment in the bar before picking its element, kept until then, its first words shown on the element while picking and a sign once it is placed (a9e434729)
- Add Send, giving an agent the comments left, and answering in the page those that ask nothing (a9e434729)
- Add telling the author, in the page and without a reload, where each comment stands and what an agent noted on it (a9e434729)
- Add `personas`, `variants` and `actions` to `window.protomatic`, declared by a project for the layer to offer them and for each comment to tell which it was left on (a9e434729)
- Add switching variants from the bar, by `Alt` and a digit, or as links to open in a new tab, the handle telling the place of the one shown (a9e434729)
- Add Keep and Drop, given on a variant as a whole, which a report opens on, those without a verdict told apart (a9e434729)
- Add showing a comment only on the variant it was left on, and `data-protomatic-variant`, naming the variant a container of the page draws (a9e434729)
- Add `privateStorage`, `privateElements` and `privateParameters`, naming what a comment never holds, so that Git can track the folder of the comments (a9e434729)
- Add `scales`, for a report to name the neighbours of each value in use (a9e434729)
- Add `protomatic wait`, `comments` and `styles`, printing the comments to act on with the files and lines to edit and what a change would reach (a9e434729)
- Add `protomatic answer`, telling the author whether comments are taken, done, passed on or awaiting them (a9e434729)
- Add `protomatic check`, telling the errors an edit left and what it changed for each comment not done (a9e434729)
- Add `protomatic browser`, opening, reading, pressing and photographing pages in the installed Chrome, the layer kept out, and `protomatic step`, putting that browser on the step a comment was left on (a9e434729)
- Add **On Protomatic** to the layer and `protomatic remarks`, for what an author says of the tool itself (a9e434729)
- Add the `designer` skill, designing an interface with you in rounds held in your project, an agent answering each Send; it needs `@auaust/metalbrain`, an optional peer (a9e434729)

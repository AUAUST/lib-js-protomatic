# @auaust/protomatic

## 0.2.0

### Minor Changes

- Change! the form comments are saved in, `entries` replacing `confident`, `unsure`, `remember`, `code`, `kinds` and `reactions` in `comments.json`: those saved before are still read, while 0.1.1 reads the new ones as empty (19b1cd985)
  - Migrate:
    1. Upgrade every checkout sharing a folder of comments together, then restart its development server
    2. Read `entries` in each script of yours reading `comments.json`
    3. Add `removed.json` to the `.gitignore` of each folder of comments
- Add replying to an answer in the panel of its comment: the reply goes with the next Send, is reported as what the comment asks now, and can be changed until answered (19b1cd985)
- Add Keep and Drop to the panel of a comment answered `done`: it keeps a quieter mark until you press one or reply, and leaves the marks then; one done before the upgrade asks nothing (19b1cd985)
- Add what was said before to the panel of a comment and to the reports, each answer that held a note and each reply, in order (19b1cd985)
- Add Review to the bar, with the count of comments to answer or judge, and a dot on the handle while some wait for you; questions are counted under "⋯" too, whatever their variant or page (19b1cd985)
- Change picking an element whose comment asks you something to open that comment for your reply, instead of starting a new one (19b1cd985)
- Change the panel of a comment to one field under a log of all that was said: what a text means is chosen under the field, a press on a text of the log changes it, and the log alone scrolls (19b1cd985)
- Change Done, at the foot of the panel, to Close while nothing is written, then Save, or Reply once answered (19b1cd985)
- Add "Add another" beside Save or Reply once something is written: it saves that and begins the next comment on the same element, the panel staying open (19b1cd985)
- Change what the page tells of comments not saved or sent: whether the server was not reached, did not answer or refused, and whether the browser or that page alone keeps them (19b1cd985)
- Change Delete in the panel to a bin that asks once more, and to delete the answers of the comment with it (19b1cd985)
- Change Comment in the menu of an element to open the panel at once, its kinds of text being chosen there (19b1cd985)
- Add names more precise than a point, to any depth, in the menus and the panel, with Top, Right, Bottom and Left under Too close and Too far (19b1cd985)
- Change the list of comments to group them by whose turn it is, those settled folded and those not showing no longer first, each telling the last thing said, its page or its variant (19b1cd985)
- Fix the list of comments closing only from the bar: its × and a press outside close it (19b1cd985)
- Fix the panel of a comment losing its field, caret, place or blank comment as the page reloads (19b1cd985)
- Fix each keystroke in a comment slowing down with the comments and elements of the page (19b1cd985)
- Fix an older copy of a comment, left in a page or in the browser, replacing newer words or bringing back a deleted comment (19b1cd985)
- Change `DELETE comments/<id>` to send when the comment was deleted, as `{ changed }`; a deletion 0.1.1 left unsaved in the browser is not carried out (19b1cd985)

### Patch Changes

- Add the open pages of one server acting as one: picking starts and ends in all, Send first saves what each holds and names one that cannot, a comment saved in one shows in the others, and the bar or a comment opened in one closes elsewhere (19b1cd985)
- Add an entry under "⋯" hiding the handle at rest, for all pages of the site in this browser, where the pointer is not touch alone (19b1cd985)
- Add `Alt` with the right and left arrows, showing the next and previous variant (19b1cd985)
- Change the look of the layer to a neutral glass the page shows through, opaque for who asks their system for less transparency or more contrast, the count of Send a badge on its button (19b1cd985)
- Change the outline of a picked element from orange to a white and dark line, which shows on a page of any color (19b1cd985)
- Change the buttons of the layer to two sizes, drawn slimmer by touch and still pressed over 44px of height (19b1cd985)
- Add to the README how a phone on the same network opens a development server, to judge its pages there (19b1cd985)
- Change the buttons of picking by touch to Pick, Cancel, `+` for the element inside, `−` for the one around, `←` and `→`, those leading nowhere disabled; on a phone, they float at the bottom in place of the handle (19b1cd985)
- Add a dashed frame around the neighbours the arrows reach while picking, on a phone for each element selected, elsewhere once an arrow key moved the selection (19b1cd985)
- Change picking an element on a phone to open the panel of its comment at once, in place of the menu, with the text written in the bar in its field (19b1cd985)
- Change the field of the bar on a phone to open a sheet right above the keyboard once tapped, the page dimmed (19b1cd985)
- Change a comment holding something, opened on a phone, to leave the keyboard closed (19b1cd985)
- Change the card of a persona to close on a phone at the first press or scroll on the page, choosing a persona or showing the story opening it again (19b1cd985)
- Fix a first tap picking an element at once, and the bar opening the keyboard, in browsers whose click does not tell a finger from a mouse (19b1cd985)
- Fix a tap on an element left by an arrow picking the neighbour selected since (19b1cd985)
- Fix the panel of a comment standing behind the keyboard of a phone (19b1cd985)
- Fix the layer standing out of sight while the page is pinched (19b1cd985)
- Fix the layer losing its place and size over a page zooming its root element (19b1cd985)
- Fix the handle taking presses on the buttons of a panel laid over it (19b1cd985)
- Fix the layer standing under a popover its page opens, of any kind, inside a component or opened again included: its panel, bar and menus show over it and take presses (19b1cd985)
- Fix the bar wrapping when it grew while open (19b1cd985)
- Fix the address saved with a comment or a Send naming a variant once its page declares none (19b1cd985)
- Add `--try` to `protomatic browser open` and `attach`, trying the comments, variants, personas and actions of a page on its author's server, what is written staying in that page and never sent (19b1cd985)
- Add `protomatic reload`, reloading every open page and waiting up to 10 s for each to be back (19b1cd985)
- Add `--proof` to `protomatic answer --state done`, telling that an edit is a proof to write cleanly once kept, and `protomatic proofs`, listing those left and failing while there is any (19b1cd985)
- Add `--code` to `protomatic answer --state passed-on`, telling that only text for the code is left, which ends no `wait --passed-on` (19b1cd985)
- Change `protomatic check` to measure each comment on whichever open page shows it, one behind a password included, after reloading those an edit left stale; what is being written in the layer is kept (19b1cd985)
- Change `protomatic wait --passed-on` to end once the Send is answered whole, with all it passed on in one report, or after a minute when nobody took it, naming the comments unanswered (19b1cd985)
- Change `protomatic wait --passed-on` to print a comment again only once its author changed it, no longer each time it is passed on (19b1cd985)
- Change `protomatic answer` to print too which comments stay open, their author having written since (19b1cd985)
- Change the reports to tell which comments are kept or dropped, as what each asks now, and to print `later:` in place of `remember:` (19b1cd985)
- Change `protomatic check` to tell when the server has no address of its own, as one run inside another program (19b1cd985)
- Change `protomatic check` to tell a network the machine left, and a sandbox forbidding the connection, with what to do (19b1cd985)
- Fix `protomatic check` not reaching a development server bound to one host, such as a network address (19b1cd985)
- Fix `protomatic check` not finding a development server moved to another address since the last Send: opening a page of it is enough (19b1cd985)
- Fix `protomatic check` and `protomatic step` taking a password page at the address of a step for that step (19b1cd985)
- Fix `Written` naming a test or a data file for an element a component draws (19b1cd985)
- Change `Written`, on a page loading 250 files or more, to search the other files the server ran too: it finds an element written past the 250th, and may name a place of another page (19b1cd985)
- Change the designer skill to act on your Keep, Drop or reply to what was done for a comment, and to write its findings from whole exchanges (19b1cd985)
- Change the designer skill to prove first, by a local override, an edit that would rewrite what others depend on, no round closing while one is left (19b1cd985)
- Change the designer skill to have every variant, persona and action of a page pressed, at each screen size the round judges, before you are told to look, and to name only addresses and controls tried (19b1cd985)
- Change the designer skill to check the pages of a stage by two agents, what can sway your verdict coming first, its faults told at once and its views kept apart until you have judged (19b1cd985)
- Change the designer skill to build a next stage from all that the Send closing the last one says, a variant kept with a request for other directions being its start, and to leave the pages of a closed stage unedited (19b1cd985)
- Change the designer skill to merge variants not told apart at a glance, and to keep a question waiting for you when its variant is deleted (19b1cd985)
- Change the designer skill to tell you the screen widths an edit left as they were, to settle a finding only at the widths you judged, and to tell you, before a round ends, each condition you judged nothing in, such as a phone (19b1cd985)
- Change the designer skill to leave the tried pages unedited once you tell of a lost connection, until your next Send (19b1cd985)
- Change the designer skill to find which edits an interrupted agent already wrote before making the others (19b1cd985)
- Change the designer skill to write in chat only what is news for you (19b1cd985)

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

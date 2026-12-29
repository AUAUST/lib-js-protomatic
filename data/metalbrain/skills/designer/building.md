# Building and checking prototypes

## Every agent

- Open, step through and check pages by the commands `pnpm protomatic --help` lists, never by a script or `playwright-cli`.
- What serves trying a prototype, not its design, is worked by a `<button data-protomatic-control>`, nothing drawn around it: Protomatic's bar offers it to the user in the page's place; your browser shows it in the page.
- Run no gate and commit nothing.
- Log as `friction` each lookup, screenshot or second try an edit needed, with the layer causing it (comment, report, token, markup, style, tool) and whether it can be fixed.
- Before returning, stop each server and browser session you started. Report briefly.

## Building

- First read `settled/everywhere`, the touched surfaces' settled files and, where a search finds it, their implementation in the project, texts included.
- Serve it by a server of your own, its comments saved in a folder of their own. Change no file the tried prototype loads: its pages would reload.
- Every page carries the comment layer and comes back on a reload as it stood: step and answers, typed text included, are written to the address, `sessionStorage` or `localStorage` each time they change, never only as the page is left.
- Before returning, play the path once, by pointer, at the window size the user's comments record, and check nothing else. Report what works and what is not ready, then, under a heading apart, your views on the design's merits.

## Checking

Change none of the pages being tried.

- Try phone and tablet widths, color schemes, the other personas, the keyboard, wording and finish. On trial, time each response, press near the edges of what looks pressable, and move with the browser's back and forward.
- Report each fault with its place, and what you did not see.

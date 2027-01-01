---
"@auaust/protomatic": patch
---

- Fix `check`, `reload` and what `wait` tells the page not reaching a development server bound to one host, such as a network address
- Change `check` and `reload` to tell when the server has no address of its own, as one run inside another program
- Change `wait --passed-on` to print a comment again only once its author changed it, no longer when whoever it told answers `passed-on`
- Fix `Written` naming a test or a data file for an element a component draws
- Fix the list of comments closing only from the bar: a press outside closes it, over a dialog of the page too

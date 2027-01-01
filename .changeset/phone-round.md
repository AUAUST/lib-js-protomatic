---
"@auaust/protomatic": patch
---

- Fix `check`, `reload` and what `wait` tells the page not reaching a development server bound to one host, such as a network address
- Change `check` and `reload` to tell when the server has no address of its own, as one run inside another program
- Change `wait --passed-on` to print a comment again only once its author changed it, no longer when whoever it told answers `passed-on`
- Fix `Written` naming a test or a data file for an element a component draws
- Fix the list of comments closing only from the bar: its × and a press outside close it, over a dialog of the page too
- Add × to the panel of a comment, which stays in view with Done, Keep and Drop while the rest scrolls
- Change Delete in the panel of a comment to ask once more, telling when answers go too and when a proof stays in the code
- Change a comment holding something, opened on a phone, to leave the keyboard closed
- Add "Review" to the bar, with the count of comments to answer or judge, and a dot on the handle, while some wait for you
- Change the list of comments to group them by whose turn it is, each bearing the sign of its mark, those settled folded
- Fix the bar wrapping when it grew while open
- Fix a comment left open in a page as Protomatic is upgraded losing the words not saved yet

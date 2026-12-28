---
"@auaust/protomatic": patch
---

- Add `protomatic check <folder>`, telling after an edit the errors it left, those in the styles and scripts a page holds included, which fail the command, and what it changed for each comment not handled yet, on the step it was left on, whether the author has a page open or not
- Add the `scales` option, for `protomatic wait` to name the neighbours of each value in use
- Add to the report of `protomatic wait` the source line holding only part of an element's text

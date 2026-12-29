---
"@auaust/protomatic": patch
---

- Add answering at a Send, in the page, the comments needing no agent to read them first: good reactions alone are done, Later alone is kept, a "Floating" one is passed on
- Change `protomatic wait` to end only at a Send holding a comment to act on
- Add `protomatic wait <folder> --passed-on`, ending once a comment is passed on, at a Send or by `protomatic answer`
- Add to the report of a Send the address its author was on, private parameters left out

---
"@auaust/protomatic": patch
---

- Add `protomatic handle <folder> <id>...`, marking the comments an agent acted on as handled: their elements take new comments, and one its author changed since stays open
- Add to the report of `protomatic wait` the id of each comment and the command marking them as handled
- Add to the list of comments a group for the handled ones, each reopened by writing in it
- Change the marks and the counts of the comment layer to concern open comments only
- Fix the shortcuts of the comment layer taking characters typed with `Alt` in a text field
- Fix the comment layer loading in the pages of a browser context created by `run-code` under `protomatic browser`

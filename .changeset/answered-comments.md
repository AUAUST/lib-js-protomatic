---
"@auaust/protomatic": patch
---

- Add `protomatic answer <folder> <id>... --state <state>`, telling the author whether comments are open, taken, done, passed on or awaiting them, with a `--note`: one its author changed since stays open
- Add the state and note of each comment to its mark, to the list and to its panel, above the fields, shown within a second without a reload, and to `protomatic comments`
- Change picking an element whose comment is done, passed on or awaiting its author to start a new comment
- Add to the report of `protomatic wait` the id of each comment and the command answering them
- Add to the list of comments a group for the done ones, each reopened by writing in it
- Change the marks and the counts of the comment layer to concern the comments not done
- Fix the shortcuts of the comment layer taking characters typed with `Alt` in a text field
- Fix the comment layer loading in the pages of a browser context created by `run-code` under `protomatic browser`

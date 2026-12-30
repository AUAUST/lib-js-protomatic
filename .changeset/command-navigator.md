---
"@auaust/protomatic": patch
---

- Change `protomatic` run without a command at a person's terminal to open a list of its commands, to search, fill in and run, instead of failing with help; an agent, CI or a pipe still gets the failure
- Change `protomatic --help` for a person to print the notes of a command under a `notes` heading, after the commands

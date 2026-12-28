---
"@auaust/protomatic": patch
---

- Add the `protomatic` command, whose `--help` tells an agent how to begin and whose commands, `browser` aside, chain with `--next`
- Add `protomatic browser`, opening, reading, pressing and photographing pages in the installed Chrome by any command of `playwright-cli`
- Add keeping the comment layer out of the pages an agent opens with `protomatic browser`, and `open <url> --layer` to let it in

---
"@auaust/protomatic": patch
---

- Add `personas`, `variants` and `actions` to `window.protomatic`: the layer draws their switchers, the persona's story and Restart, and tells the page what is chosen by `applyPersona` and `applyVariant`
- Add to each comment and its report the persona and the variant it was left on
- Change the type of `window.protomatic` from `ProjectFacts` to `ProjectDeclaration`, now exported

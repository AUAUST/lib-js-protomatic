// The three looks, laid over the built layer from this page alone.

const area = (across) =>
  `position: absolute; inset: -7px ${across}px; content: "";`;

const slimmer = `
:host .menu.row:not(.apart) button { min-height: 34px; border-radius: 11px; }

:host :is(.editor, .list) > header button,
:host .editor :is(.line, .said, .judgement, .saving) button,
:host .editor .meanings :is(label, button, .other) {
  position: relative;
  box-sizing: border-box;
  flex: none;
  min-width: 30px;
  min-height: 30px;
  height: 30px;
  padding: 0 11px;
  border-radius: 9px;
  background-color: var(--protomatic-fill);
  box-shadow: var(--protomatic-rim);
  font: 500 13px/30px system-ui, sans-serif;
}
:host :is(.editor, .list) > header button::after,
:host .editor :is(.line, .said, .judgement, .saving) button::after,
:host .editor .meanings :is(label, button)::after { ${area(0)} }

:host :is(.editor, .list) > header {
  gap: 6px;
  padding: 8px 8px 8px 12px;
}
:host .list > header { padding-inline-start: 16px; }
:host :is(.editor, .list) > header .close,
:host .editor .line button {
  display: grid;
  place-items: center;
  width: 30px;
  padding: 0;
  font-size: 17px;
  line-height: 1;
}
:host .editor .line button { font-size: 14px; }
:host :is(.editor, .list) > header .close::after,
:host .editor .line button::after { ${area(-3)} }
:host .editor > header .asked { min-width: 70px; }
:host .editor > header .confirm {
  background-color: light-dark(#fbdcd2, #5e2410);
  color: var(--protomatic-ink-bad);
}

:host .editor .line { align-items: center; padding: 7px 3px 7px 0; }
:host .editor .middle { padding-block: 0; }
:host .editor > footer { gap: 14px 6px; padding: 8px 12px 12px; }
:host .editor .composer .said { min-height: 18px; }
:host .editor .composer .said:has(button:not([hidden])) { min-height: 30px; }
:host .editor .composer .said:has(button:not([hidden])) ~ textarea,
:host .editor .composer .said:has(button:not([hidden])) + * textarea { margin-top: 8px; }
:host .editor textarea { margin-top: 6px; }

/* The padding lets the areas of its first and last rows out, as it scrolls. */
:host .editor .meanings {
  gap: 14px 6px;
  max-height: 74px;
  margin: 1px -1px -7px;
  padding: 7px 1px;
}
:host .editor .meanings .other { width: 130px; font: 400 16px/1 system-ui, sans-serif; }
:host .editor .meanings .back { font-weight: 650; }
:host .editor .meanings label:has(:checked) { background-color: var(--protomatic-ink); }
:host .editor .judgement [aria-pressed="true"] {
  outline: 0;
  background-color: var(--protomatic-ink);
  color: var(--protomatic-ink-reversed);
}
:host :is(.editor, .list) button[hidden] { display: none; }
`;

const bin = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#000" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5h11M6 4.5v-2h4v2M4 4.5l.6 9h6.8l.6-9M6.7 7v4M9.3 7v4"/></svg>',
)}")`;

const fewer = `${slimmer}
:host .editor > header .close,
:host .editor .line button { display: none; }
:host .editor .line { min-height: 30px; }

:host .editor > header .asked:not([aria-label]) {
  width: 30px;
  min-width: 30px;
  padding: 0;
  background-color: transparent;
  box-shadow: none;
  font-size: 0;
}
:host .editor > header .asked:not([aria-label])::after { ${area(-7)} }
:host .editor > header .asked:not([aria-label])::before {
  position: absolute;
  inset: 7px;
  background: var(--protomatic-ink-soft);
  content: "";
  -webkit-mask: ${bin} center / contain no-repeat;
  mask: ${bin} center / contain no-repeat;
}

:host .editor .judgement {
  gap: 0;
  border-radius: 9px;
  box-shadow: var(--protomatic-rim);
}
:host .editor .judgement button { box-shadow: none; }
:host .editor .judgement button:first-child { border-radius: 9px 0 0 9px; }
:host .editor .judgement button:last-child {
  border-inline-start: 1px solid var(--protomatic-hair);
  border-radius: 0 9px 9px 0;
}

:host .editor .saving button[data-empty] { font-size: 0; }
:host .editor .saving button[data-empty]::before {
  font-size: 13px;
  content: "Close";
}
`;

const looks = {
  now: "",
  slimmer,
  fewer,
};

const sheet = new CSSStyleSheet();

const kept = "buttons-trial-look";

function show(look) {
  localStorage.setItem(kept, look);

  sheet.replaceSync(looks[look]);

  document.querySelector(`[name="look"][value="${look}"]`).checked = true;
}

/**
 * Names the button at the foot by what it does now: a text, or a reaction being
 * chosen, is saved; otherwise it only closes.
 */
function nameFoot(root) {
  const isFewer = localStorage.getItem(kept) === "fewer";

  for (const editor of root.querySelectorAll(".editor")) {
    const button = editor.querySelector(".saving button");

    const isWritten = (
      [...editor.querySelectorAll("textarea")].some(
        ({ value }) => value.trim() !== "",
      ) || editor.querySelector(".meanings .back:not([hidden])") !== null
    );

    const isEmpty = isFewer && !isWritten;

    button.toggleAttribute("data-empty", isEmpty);

    if (isEmpty) {
      button.ariaLabel = "Close";
    } else {
      button.removeAttribute("aria-label");
    }
  }
}

document
  .querySelector(".looks")
  .addEventListener("change", ({ target }) => show(target.value));

show(localStorage.getItem(kept) in looks ? localStorage.getItem(kept) : "now");

// The layer starts after the page, and may be put back by it.
setInterval(() => {
  const root = document.querySelector("protomatic-layer")?.shadowRoot;

  if (root) {
    if (!root.adoptedStyleSheets.includes(sheet)) {
      root.adoptedStyleSheets.push(sheet);
    }

    nameFoot(root);
  }
}, 100);

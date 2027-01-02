export const allowedOrigin = "https://shop.example";

export const foreignOrigin = "https://foreign.example";

/**
 * How long one call to the browser may take before it hangs. Under the limit of
 * a test, so the call is named: one takes under 100 ms, the machine busy.
 */
export const stepLimit = 4000;

/**
 * How long the browser of an agent may take to close: Chrome alone takes 5 s on
 * a quiet machine and was seen over 10, whatever Protomatic does.
 */
export const closingLimit = 30_000;

/**
 * For a test whose own steps, none slow, add up to nearly the 5 s a test has by
 * default: reloads, saves and commands follow each other in it.
 */
export const longLimit = 15_000;

/**
 * How long Chrome may take to open before it is stuck: under half a second
 * on a quiet machine.
 */
export const launchLimit = 5000;

/**
 * For Chrome to open and be reached, tried twice.
 */
export const openingLimit = 2 * (launchLimit + stepLimit) + 2000;

/**
 * The page most tests of the layer run on, with its styles.
 */
export const shopPage = `<!doctype html>
<meta name="viewport" content="width=device-width"><title>Shop</title>
<link rel="stylesheet" href="/shop.css">
<h1>Families</h1>
<ul></ul>
<p><a href="/away">Read more</a> <button disabled>Sold out</button></p>
<price-tag></price-tag>
<dialog><button>Close</button></dialog>
<script>
  window.reached = [];
  function draw(names) {
    document.querySelector("ul").innerHTML = names
      .map((name) => "<li><span>" + name + "</span> <button>Buy</button></li>")
      .join("");
  }
  draw(["Citadel", "Arzier", "Plasma"]);
  customElements.define("price-tag", class extends HTMLElement {
    connectedCallback() {
      this.attachShadow({ mode: "open" }).innerHTML = "<b>CHF 60</b>";
    }
  });
  for (const type of ["click", "keydown", "keyup", "pointerdown"]) {
    document.addEventListener(type, () => window.reached.push(type), type.startsWith("key"));
  }
</script>`;

export const shopStyles = `* { box-sizing: border-box; }
ul {
  --gap: 12px;
  padding: 0;

  & > li {
    padding: var(--gap);
  }
}
@media (width > 1px) {
  ul > li { color: teal; }
}
@media (width < 1px) {
  ul > li { color: red; }
}
`;

/**
 * What the layer shows, as expressions run in its page.
 */
export const layer = "document.querySelector('protomatic-layer')";

export const handle = `${layer}.shadowRoot.querySelector('.handle')`;

export const status = `${layer}?.shadowRoot.querySelector('.handle')?.title.replace('Protomatic: ', '').replace(/, variant .*/u, '')`;

export const isPicking = `${layer}.shadowRoot.querySelector('.handle').classList.contains('busy')`;

export const bar = `${layer}.shadowRoot.querySelector('.menu.row')`;

export const nested = `${layer}.shadowRoot.querySelector('.menu:not(.row)')`;

export const outline = `[...${layer}.shadowRoot.querySelectorAll('.outline')].find((box) => !box.hidden)`;

export const outlined = `${outline}?.textContent`;

export const draft = `${layer}.shadowRoot.querySelector('.draft textarea')`;

export const isDrafting = `${draft} !== null && ${layer}.shadowRoot.activeElement === ${draft}`;

export const outcome = `${layer}.shadowRoot.querySelector('.outcome:not([hidden])')?.textContent`;

export const editor = `${layer}.shadowRoot.querySelector('.editor:not([hidden])')`;

/**
 * What ends the open editor, in its foot.
 */
export const foot = `${editor}.querySelector('.saving button:last-child')`;

export const panel = `${editor}?.querySelector('h2').textContent`;

/**
 * How many elements the frame tells the arrows reach, the one selected included.
 */
export const reached = `${layer}.shadowRoot.querySelectorAll('.reach:not([hidden]) > :not(.frame)').length`;

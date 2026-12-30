(() => {
  "use strict";
  const { rates, calculate } = globalThis.Pressfold;
  const base = document.currentScript.src;
  const asset = path => new URL(path, base).href;
  const money = cents => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
  const count = n => n.toLocaleString("en-US");
  const views = { cover: "Front cover", spread: "Inside spread", back: "Back cover" };

  const icons = {
    left: '<path d="M20 12H4m7 7-7-7 7-7"/>',
    right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    plus: '<path d="M5 12h14m-7-7v14"/>',
    minus: '<path d="M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    expand: '<path d="M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6"/>',
    tag: '<path d="M12 3H4a1 1 0 0 0-1 1v8l8.5 8.5a1.8 1.8 0 0 0 2.5 0L20.5 14a1.8 1.8 0 0 0 0-2.5Z"/><circle cx="8" cy="8" r="1"/>',
    printer: '<path d="M6 9V3h12v6M6 17H3a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-3M6 14h12v7H6zM18 12h.2"/>',
    reset: '<path d="M3 4v6h6M3.5 10a8.5 8.5 0 1 1 1.3 7.2"/>',
  };
  function icon(name, size = 20) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"
      fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  }

  function stepper(key, label) {
    return `<div class="field">
      <div class="field-label">
        <label for="${key}">${label}</label>
        ${key === "pages" ? `<button class="info" data-guide="pages" aria-label="About page counts">${icon("info", 17)}</button>` : ""}
      </div>
      <div class="stepper">
        <button data-step="-1" data-field="${key}" aria-label="Decrease ${label.toLowerCase()}">${icon("minus")}</button>
        <input id="${key}" type="text" inputmode="numeric" autocomplete="off" aria-describedby="${key}-error">
        <button data-step="1" data-field="${key}" aria-label="Increase ${label.toLowerCase()}">${icon("plus")}</button>
      </div>
      <div id="${key}-error" class="error" aria-live="polite"></div>
    </div>`;
  }

  const preview = `
    <section class="preview" aria-label="Booklet preview">
      <div class="preview-label">Live preview</div>
      <button class="expand circle" aria-label="Expand preview">${icon("expand")}</button>
      <div class="scene">
        <div class="book" aria-hidden="true">
          <div class="leaves"></div>
          <div class="face">
            <img class="cover" src="${asset("assets/drift.webp")}" alt="" fetchpriority="high" draggable="false">
            <div class="spread">
              <div class="story">
                <span>DRIFT &nbsp;/&nbsp; 01</span>
                <b>Along<br>the coast</b>
                <div class="sun"></div>
                <p>We woke before the fishing boats. The tide had left a narrow path of black sand, and beyond the last bend we could see the snow line on the mountain.</p>
                <small>02</small>
              </div>
              <div class="landscape"></div>
            </div>
            <div class="back">
              <span>DRIFT &nbsp;/&nbsp; FIELD NOTES</span>
              <div class="sun"></div>
              <span class="colophon"></span>
            </div>
            <i class="staple"></i><i class="staple"></i>
          </div>
        </div>
      </div>
      <div class="carousel">
        <button class="circle" data-turn="-1" aria-label="Previous view">${icon("left")}</button>
        <span aria-live="polite"></span>
        <button class="circle" data-turn="1" aria-label="Next view">${icon("right")}</button>
      </div>
    </section>`;

  const swatch = id => `<span class="swatch ${id}" aria-hidden="true"></span>`;
  const paperChoices = Object.entries(rates.papers).map(([id, stock]) => `
    <label class="choice">
      <input type="radio" name="paper" value="${id}" aria-describedby="paper-error">
      ${swatch(id)}
      <span class="tick">${icon("check", 15)}</span>
      <strong>${stock.name}</strong>
      <span class="weight">${stock.gsm} gsm</span>
    </label>`).join("");

  function breakdown(q, includeDiscount = true) {
    return `<div class="row"><span>Setup fee</span><span>${money(q.setup)}</span></div>
      <div class="row"><span>Printing <span class="detail">(${count(q.copies)} × ${money(q.unit)})</span></span>
      <span>${money(q.printing)}</span></div>
      ${includeDiscount && q.discountedCopies ? `<div class="row saving"><span>Volume discount <span>(${rates.discountPercent}% on ${count(q.discountedCopies)} ${q.discountedCopies === 1 ? "copy" : "copies"})</span></span><span>−${money(q.savings)}</span></div>` : ""}`;
  }

  function receipt(q) {
    const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    return `<article class="sheet">
      <div class="row imprint"><strong></strong><span>${today}</span></div>
      <h2>Zine print quote</h2>
      <dl>
        <div><dt>Format</dt><dd>A5 (148 × 210 mm)</dd></div>
        <div><dt>Binding</dt><dd>Saddle stitched</dd></div>
        <div><dt>Ink</dt><dd>Two-color print</dd></div>
        <div><dt>Paper stock</dt><dd>${q.stock.name}, ${q.stock.gsm} gsm</dd></div>
        <div><dt>Page count</dt><dd>${q.pages} incl. cover</dd></div>
        <div><dt>Quantity</dt><dd>${count(q.copies)} ${q.copies === 1 ? "copy" : "copies"}</dd></div>
      </dl>
      <div class="costs">${breakdown(q)}</div>
      <div class="row grand"><strong>Estimated total</strong><strong>${money(q.total)}</strong></div>
      <p class="average">${money(q.perCopy)} per copy, including setup</p>
      <div class="notes">
        <p>Copies 1–${rates.discountFrom - 1} cost ${money(q.unit)} each. From copy ${rates.discountFrom}, each additional copy costs ${money(q.discountedUnit)} (${rates.discountPercent}% off).</p>
        <p>Sample estimate in USD. Tax and shipping excluded. No order has been placed.</p>
      </div>
    </article>`;
  }

  class PressfoldQuote extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({mode: "open"});
      this.find = selector => root.querySelector(selector);
      root.innerHTML = `
        <link rel="stylesheet" href="${asset("pressfold.css")}">
        <div class="widget" hidden>
          <div class="layout">
            <div class="intro">
              <h1>Build your zine<svg class="star" viewBox="0 0 40 40" aria-hidden="true">
                <path d="M20 0v40M0 20h40M5.86 5.86l28.28 28.28M5.86 34.14 34.14 5.86" stroke="currentColor" stroke-width="6"/>
              </svg></h1>
              <p>A5 (148 × 210 mm) <span>·</span> Saddle stitched <span>·</span> Two-color print</p>
            </div>
            ${preview}
            <div class="controls">
              <fieldset>
                <legend>Paper stock</legend>
                <div class="choices">${paperChoices}</div>
                <div id="paper-error" class="error" aria-live="polite"></div>
              </fieldset>
              <div class="numbers">
                ${stepper("pages", "Page count")}
                ${stepper("copies", "Quantity")}
              </div>
            </div>
            <div class="quote">
              <div class="costs"></div>
              <button class="discount" data-guide="pricing">
                ${icon("tag", 17)}<span></span><strong></strong>
              </button>
              <div class="order">
                <div class="total">
                  <div>Estimated total</div>
                  <div class="amount" aria-live="polite" aria-atomic="true"></div>
                </div>
                <div class="actions">
                  <button class="primary" id="print">${icon("printer", 21)} Print quote</button>
                  <button class="reset" aria-label="Reset quote" title="Reset quote">${icon("reset", 21)}</button>
                </div>
              </div>
            </div>
          </div>
          <div class="guides">
            <button data-guide="paper">Paper guide</button>
            <button data-guide="pricing">How pricing works</button>
          </div>
          <dialog class="modal">
            <button class="circle close" aria-label="Close">${icon("close")}</button>
            <div class="modal-body"></div>
          </dialog>
          <div class="printed"></div>
        </div>`;
      this.find("link").addEventListener("load", () => { this.find(".widget").hidden = false; });
      this.preview = this.find(".preview");
      this.dialog = this.find("dialog");
      root.addEventListener("input", () => this.update());
      root.addEventListener("click", e => this.onClick(e));
      root.addEventListener("keydown", e => {
        if (e.target.matches(".stepper input") && ["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          this.step(e.target.id, e.key === "ArrowUp" ? 1 : -1);
        }
      });
      this.dialog.addEventListener("click", e => {
        if (e.target === this.dialog) this.dialog.close();
      });
      this.dialog.addEventListener("close", () => {
        if (this.dialog.contains(this.preview)) {
          this.find(".intro").after(this.preview);
          this.find(".expand").focus({preventScroll: true});
        }
        this.find(".modal-body").replaceChildren();
      });
      this.reset();
    }

    onClick(e) {
      const button = e.target.closest("button");
      if (!button) return;
      const { step, field, turn, guide } = button.dataset;
      if (step) this.step(field, Number(step));
      if (turn) {
        const names = Object.keys(views);
        this.view = names[(names.indexOf(this.view) + Number(turn) + names.length) % names.length];
        this.updatePreview();
        this.notify();
      }
      if (guide) this.showGuide(guide);
      if (button.matches(".close")) this.dialog.close();
      if (button.matches(".expand")) this.open("zoom", "Booklet preview", this.preview);
      if (button.matches(".reset")) this.reset();
      if (button.id === "print" && !this.quote.errors) {
        this.open("proof", "Zine print quote", this.find(".printed").innerHTML +
          `<button class="primary" id="confirm-print">${icon("printer")} Print or save PDF</button>`);
      }
      if (button.id === "confirm-print") window.print();
    }

    reset() {
      this.configure({
        pages: Math.min(rates.maxPages, Math.max(16, rates.minPages)),
        paper: Object.keys(rates.papers)[0],
        copies: Math.min(rates.maxCopies, rates.discountFrom - 1),
        view: "cover",
      });
    }

    get selection() {
      return {
        pages: this.find("#pages").value,
        paper: this.find("input:checked")?.value || "",
        copies: this.find("#copies").value,
        view: this.view,
      };
    }

    configure({pages, copies, paper, view}) {
      if (pages != null) this.find("#pages").value = pages;
      if (copies != null) this.find("#copies").value = copies;
      if (paper != null) {
        for (const radio of this.shadowRoot.querySelectorAll("input[type=radio]")) {
          radio.checked = radio.value === paper;
        }
      }
      if (Object.hasOwn(views, view)) this.view = view;
      this.update();
    }

    step(field, direction) {
      const [min, max, step] = field === "pages" ? [rates.minPages, rates.maxPages, 4] : [1, rates.maxCopies, 1];
      const input = this.find("#" + field);
      const value = Number(input.value);
      const round = direction > 0 ? Math.floor : Math.ceil;
      const next = Number.isFinite(value) ? (round(value / step) + direction) * step : min;
      input.value = Math.max(min, Math.min(max, next));
      this.update();
    }

    notify() {
      this.dispatchEvent(new CustomEvent("quotechange", { detail: this.selection, bubbles: true }));
    }

    updatePreview() {
      const q = this.quote;
      this.preview.dataset.view = this.view;
      this.find(".carousel span").textContent = views[this.view];
      if (!q.errors) {
        this.preview.dataset.paper = q.paper;
        this.preview.style.setProperty("--sheets", q.pages / 4);
        this.preview.style.setProperty("--stock", q.stock.gsm / 100);
        this.find(".colophon").textContent = `${q.pages} PP  /  ${q.stock.gsm} GSM  /  ${count(q.copies)} ${q.copies === 1 ? "COPY" : "COPIES"}`;
        this.preview.setAttribute("aria-label", `Drift, ${q.pages} pages on ${q.stock.name} paper, ${count(q.copies)} copies`);
      }
    }

    update() {
      const selected = this.selection;
      const q = this.quote = calculate(selected);
      for (const field of ["copies", "pages", "paper"]) {
        const message = q.errors?.[field] || "";
        this.find(`#${field}-error`).textContent = message;
        if (field !== "paper") this.find(`#${field}`).setAttribute("aria-invalid", Boolean(message));
      }
      for (const button of this.shadowRoot.querySelectorAll("[data-step]")) {
        const { field, step } = button.dataset;
        const min = field === "pages" ? rates.minPages : 1;
        const max = field === "pages" ? rates.maxPages : rates.maxCopies;
        const value = Number(selected[field]);
        button.disabled = !q.errors?.[field] && value === (Number(step) < 0 ? min : max);
      }

      this.find("#print").disabled = Boolean(q.errors);
      this.find(".quote .costs").innerHTML = q.errors ? "" : breakdown(q, false);
      this.find(".discount span").textContent = q.discountedCopies
        ? `Volume discount · ${rates.discountPercent}% off ${count(q.discountedCopies)} ${q.discountedCopies === 1 ? "copy" : "copies"}`
        : `Save ${rates.discountPercent}% on copies ${rates.discountFrom} and up`;
      this.find(".discount strong").textContent = q.savings ? `−${money(q.savings)}` : "";
      this.find(".amount").innerHTML = q.errors ? `<strong>—</strong><small>Check your selections</small>` :
        `<strong>${money(q.total)}</strong><small>${money(q.perCopy)} per copy</small>`;
      this.find(".printed").innerHTML = q.errors
        ? "Incomplete quote. Check the selected paper, page count and quantity."
        : receipt(q);
      if (!q.errors) this.find(".printed .imprint strong").textContent = this.getAttribute("shop") || "Pressfold";
      this.updatePreview();
      this.notify();
    }

    open(kind, title, content) {
      this.dialog.className = `modal ${kind}`;
      this.dialog.setAttribute("aria-label", title);
      const body = this.find(".modal-body");
      if (typeof content === "string") body.innerHTML = content;
      else body.replaceChildren(content);
      this.dialog.showModal();
      this.dialog.scrollTop = 0;
    }

    showGuide(name) {
      if (name === "paper") {
        const papers = Object.entries(rates.papers).map(([id, stock]) => `
          <div class="stock-info">${swatch(id)}<div>
          <h3>${stock.name} · ${stock.gsm} gsm</h3>
          <p>${stock.description}</p>
          <small>${money(stock.sheetCents)} per 4 pages</small></div></div>`).join("");
        this.open("guide", "Paper guide", `<h2>Paper guide</h2>${papers}`);
      }
      if (name === "pages") {
        this.open("guide", "Page count", `<h2>Page count</h2>
          <p>Each folded sheet makes four pages. Include the front and back covers, their inside faces and any blank pages.</p>
          <p>Choose a multiple of four between ${rates.minPages} and ${rates.maxPages}. For example, a 16-page zine uses four folded sheets.</p>`);
      }
      if (name === "pricing") {
        const q = this.quote;
        this.open("guide", "How pricing works", `<h2>How pricing works</h2>
          <h3>One setup fee</h3>
          <p>Each print run starts at ${money(rates.setupCents)}. Each copy adds the cost of one sheet of your chosen paper for every four pages.</p>
          <h3>${rates.discountPercent}% volume discount</h3>
          <p>The first ${rates.discountFrom - 1} copies stay at full price. The discount starts with copy ${rates.discountFrom} and applies to each copy after it.</p>
          ${q.errors ? "" : `<p class="example">For ${q.pages} pages on ${q.stock.name} paper, copies 1–${rates.discountFrom - 1} cost ${money(q.unit)} each. Additional copies cost ${money(q.discountedUnit)} each.</p>`}
          <p>The average cost per copy includes setup and is rounded to the nearest cent. Prices are in USD before tax and shipping.</p>`);
      }
    }
  }

  customElements.define("pressfold-quote", PressfoldQuote);
})();

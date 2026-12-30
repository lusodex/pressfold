# Pressfold

A self-directed portfolio project for a fictional zine printer. Customers can preview an A5 booklet, compare paper stocks and print an itemized estimate. The same calculator runs on two storefronts.

[Case study](portfolio/case-study.md) · [Watch the 38-second walkthrough](https://lusodex.github.io/pressfold/portfolio/pressfold-walkthrough.mp4)

![Pressfold mobile calculator](portfolio/cover-wide.png)

## Run the demo

Clone or download this repository, then open [index.html](index.html) from the local copy in a modern browser. No build, server, account or internet connection is required.

To host the demo, copy `index.html`, `folio.html`, the root CSS and JavaScript files, and the `assets/` directory to your static site. Keep their relative paths intact.

1. Start with 16 pages, Standard paper and 49 copies. The estimate is **$108.00**.
2. Increase the quantity to 50. Only the added copy gets 20% off. The new total is **$109.60**.
3. Use the preview arrows to see the inside spread and back cover. **Switch storefront** opens [Folio Press](folio.html) with the same inputs and preview.
4. Select **Print quote**, then **Print or save PDF**. The browser handles the printer or PDF destination. [See the sample sheet](portfolio/pressfold-quote.pdf).

The quote covers two-color printing and saddle stitching. Tax, shipping, uploads, accounts, checkout and order fulfillment are outside this demo. Calculations run in the browser. Switching shops carries the selections in the destination link.

## Change a price

Edit [rates.js](rates.js) and reload both pages. For example, change Standard's `sheetCents` from `50` to `55`. A 16-page copy uses four sheets, so the base price becomes $2.20. A run of 49 then costs $117.80 including setup. The UI, guides and printed quotes all use that rate file.

| Stock | Weight | Per folded sheet | Per 16-page copy | Each copy from 50 |
| --- | --- | ---: | ---: | ---: |
| Standard | 100 gsm | $0.50 | $2.00 | $1.60 |
| Recycled | 120 gsm | $0.55 | $2.20 | $1.76 |
| Premium | 150 gsm | $0.65 | $2.60 | $2.08 |

- Enter prices as whole US cents. `setupCents` applies once per run.
- Keep page limits divisible by four. The sample accepts 8–64 pages, including the cover, and 1–10,000 copies.
- `discountFrom` is the first discounted copy. `discountPercent` applies to that copy and each additional one. The calculator rounds the discounted unit price to cents before multiplying. The displayed average includes setup and is rounded separately.
- [pricing.js](pricing.js) validates inputs and computes the quote. Invalid orders have no price and cannot be printed from the calculator.

## Embed on another page

Keep the calculator scripts, CSS and `assets/` together. This example assumes those files are in a `pressfold/` folder next to the host page. Load the scripts once, in order, then place the element wherever the quote should appear.

```html
<script defer src="./pressfold/rates.js"></script>
<script defer src="./pressfold/pricing.js"></script>
<script defer src="./pressfold/pressfold.js"></script>
<pressfold-quote shop="My Print Shop"></pressfold-quote>
```

The component uses a shadow root and container queries. It loads its styles relative to `pressfold.js`. The shop can set `--pf-font`, `--pf-heading`, `--pf-ink`, `--pf-accent`, `--pf-stage`, `--pf-background` and `--pf-radius` on the element. [storefront.css](storefront.css) contains the two demo themes, font declarations and the rule that hides store navigation on paper. Add a similar print rule for any host content that should stay off the quote.

[storefront.js](storefront.js) connects the sample navigation to the widget. Use `configure({ pages: 16, paper: "standard", copies: 50, view: "cover" })` to set a selection. Listen for `quotechange` to read `event.detail`. The host controls navigation and links. The widget does not change the host URL.

## Check the implementation

Use Node.js 20 or newer and run the commands from the repository root.

**Pricing tests.** Run `npm test` on a fresh clone. These tests use Node.js alone.

**Browser tests.** Install the test dependency first.

```sh
npm ci
npm run test:browser
```

The browser suite uses installed Edge on Windows and Chrome elsewhere. Set `BROWSER_CHANNEL` to `msedge` or `chrome` to override it.

- Seven pricing tests cover 1, 49, 50 and 51 copies, all 45 page and paper combinations, invalid entries and rounding.
- Four browser tests check both themes, keyboard input, errors, preview controls, layout at 320–1440 px, print styles, isolation and a simulated rate change.
- The tests lock in the sample rate card. Update expected fixture prices if you intentionally change it.

## Portfolio files

[Mobile screenshot](portfolio/mobile.png) · [Pressfold](portfolio/pressfold.png) · [Folio Press](portfolio/folio.png) · [1000 × 750 cover](portfolio/cover.png) · [1280 × 769 cover](portfolio/cover-wide.png)

The [Drift cover](assets/drift.webp) uses generated artwork. See the [artwork prompt and process](portfolio/cover-art.md). DM Sans, Newsreader and IBM Plex Mono are self-hosted with their SIL Open Font License files in `assets/`.

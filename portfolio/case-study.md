# Pressfold · Instant zine print quotes

**Independent portfolio project for two fictional print shops**

![Mobile quote at 49 copies](cover.png)

### The brief

A printer answers the same questions by email every day. What would 50 copies cost? Would recycled stock change the price? Could a customer take the exact specs to the print counter?

### The customer experience

A visitor chooses paper, page count and quantity. The booklet shows the stock, folded sheets and cover artwork. A price breakdown separates setup, printing and any discount. The customer can print the quote or save a PDF without creating an account.

The key interaction takes one click. Increasing the quantity from 49 to 50 changes the total from **$108.00 to $109.60**. The discount applies to the added copy. The first 49 keep their original price.

### The shop owner's experience

One JavaScript component fits two storefronts. Each shop controls its own typography, layout and colors. A single rate file controls pricing in both. The component uses integer cents, and the printable sheet uses the same result as the live total.

### Try it

[Open Pressfold](../index.html) · [Open Folio Press](../folio.html) · [Watch the walkthrough](pressfold-walkthrough.mp4) · [Inspect a printable quote](pressfold-quote.pdf)

![Pressfold with a discount on the 50th copy](pressfold.png)

![The same quote in Folio Press with the inside spread open](folio.png)

### Portfolio listing

**Pressfold – Live print quote calculator**

Front-end development · JavaScript · HTML · CSS · Responsive design

I built a mobile quote calculator for a fictional zine printer. Visitors choose paper, page count and quantity, then print an itemized estimate. I used one component across two storefronts and kept prices in a single editable file. Try changing 49 copies to 50 to see how the volume discount works.

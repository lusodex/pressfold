const { test } = require("node:test");
const assert = require("node:assert/strict");
require("../rates.js");
require("../pricing.js");
const { calculate, rates } = globalThis.Pressfold;
const standard = { pages: "16", paper: "standard", copies: "49" };

for (const [copies, total] of [[1, 1200], [49, 10800], [50, 10960], [51, 11120]]) {
  test(`16 pages on standard, ${copies} copies`, () => {
    const quote = calculate({ ...standard, copies });
    assert.equal(quote.total, total);
    assert.equal(quote.savings, Math.max(0, copies - 49) * 40);
    assert.equal(quote.perCopy, Math.round(total / copies));
  });
}

test("all page counts and paper stocks keep the first 49 at full price", () => {
  for (const [paper, sheetCents] of Object.entries({ standard: 50, recycled: 55, premium: 65 })) {
    for (let pages = 8; pages <= 64; pages += 4) {
      for (const copies of [1, 48, 49, 50, 51, 100, 10000]) {
        const q = calculate({ paper, pages, copies });
        const unit = (pages / 4) * sheetCents;
        const fullPrice = Math.min(49, copies);
        assert.equal(q.total, 1000 + fullPrice * unit + (copies - fullPrice) * (unit * 4 / 5));
        assert.ok(Number.isSafeInteger(q.total));
      }
    }
  }
});

test("invalid inputs return field errors and no stale totals", () => {
  for (const [field, values] of Object.entries({
    pages: ["", 4, 9, 15, 18, 65, 68, "1e1", "16.0"],
    paper: ["", "silk", "constructor", "__proto__"],
    copies: ["", " ", 0, "-2", 1.2, "3e2", "abc", 10001],
  })) {
    for (const value of values) {
      const result = calculate({ ...standard, [field]: value });
      assert.ok(result.errors[field]);
      assert.equal(result.total, undefined);
    }
  }
  assert.deepEqual(Object.keys(calculate({}).errors), ["pages", "paper", "copies"]);
});

test("custom rates round each discounted copy to a cent before multiplying", () => {
  const changed = structuredClone(rates);
  changed.setupCents = 875;
  changed.discountFrom = 3;
  changed.discountPercent = 25;
  changed.papers.standard.sheetCents = 51;
  const q = calculate({ ...standard, pages: 8, copies: 5 }, changed);
  assert.equal(q.discountedUnit, 77);
  assert.equal(q.total, 875 + 2 * 102 + 3 * 77);
});

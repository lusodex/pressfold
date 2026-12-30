// The live estimate, paper guide and printed quote share this calculation.
globalThis.Pressfold.calculate = function calculate({ pages, paper, copies }, rates = Pressfold.rates) {
  const errors = {};
  const whole = value => /^[0-9]+$/.test(String(value)) && Number.isSafeInteger(Number(value));
  if (!whole(pages) || pages < rates.minPages || pages > rates.maxPages || pages % 4 !== 0) {
    errors.pages = `Use a multiple of 4 from ${rates.minPages} to ${rates.maxPages} pages.`;
  }
  if (!Object.hasOwn(rates.papers, paper)) {
    errors.paper = "Select an available paper stock.";
  }
  if (!whole(copies) || copies < 1 || copies > rates.maxCopies) {
    errors.copies = `Enter a whole number from 1 to ${rates.maxCopies.toLocaleString("en-US")} copies.`;
  }
  if (Object.keys(errors).length) return { errors };

  const quantity = Number(copies);
  const stock = rates.papers[paper];
  const unit = (Number(pages) / 4) * stock.sheetCents;
  const discountedUnit = Math.round(unit * (100 - rates.discountPercent) / 100);
  const discountedCopies = Math.max(0, quantity - rates.discountFrom + 1);
  const printing = unit * quantity;
  const savings = (unit - discountedUnit) * discountedCopies;
  const total = rates.setupCents + printing - savings;
  return {
    pages: Number(pages), paper, stock, copies: quantity,
    setup: rates.setupCents, unit, discountedUnit, discountedCopies,
    printing, savings, total, perCopy: Math.round(total / quantity),
  };
};

// Shop rate card. All prices are in US cents. Each folded sheet adds four pages.
globalThis.Pressfold = {
  rates: {
    setupCents: 1000,
    minPages: 8,
    maxPages: 64,
    maxCopies: 10000,
    discountFrom: 50, // The first copy that earns the discount.
    discountPercent: 20,
    papers: {
      standard: {
        name: "Standard",
        gsm: 100,
        sheetCents: 50,
        description: "Smooth, bright and uncoated. A versatile choice for type, line art and bold colors.",
      },
      recycled: {
        name: "Recycled",
        gsm: 120,
        sheetCents: 55,
        description: "Warm white with visible fibers. Gives illustrations and collages a softer, textured finish.",
      },
      premium: {
        name: "Premium",
        gsm: 150,
        sheetCents: 65,
        description: "Heavy, satin-finish stock with a subtle sheen. Suits photo essays and art editions.",
      },
    },
  },
};

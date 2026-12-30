// The storefront owns navigation. The embed never writes to its host's URL.
const widget = document.querySelector("pressfold-quote");
const switcher = document.querySelector(".switch");
const params = new URLSearchParams(location.search);
const keys = ["pages", "paper", "copies", "view"];
const selected = Object.fromEntries(keys.filter(key => params.has(key)).map(key => [key, params.get(key)]));
widget.configure(selected);

function updateStoreLink() {
  switcher.search = new URLSearchParams(widget.selection);
}
widget.addEventListener("quotechange", updateStoreLink);
updateStoreLink();

for (const button of document.querySelectorAll("[data-guide]")) {
  button.addEventListener("click", () => widget.showGuide(button.dataset.guide));
}

const { test, before, after, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright-core");

let browser, page, errors;
const project = resolve(__dirname, "..");
const open = async (shop = "index", query = "") => {
  await page.goto(pathToFileURL(resolve(project, shop + ".html")).href + query);
  await page.locator(".widget").waitFor();
  await page.evaluate(() => document.fonts.ready);
};
const select = selector => page.locator(selector);
const text = selector => select(selector).textContent();
const button = name => page.getByRole("button", { name, exact: true });
const setSize = (width, height = 800) => page.setViewportSize({width, height});
const selection = () => select("pressfold-quote").evaluate(widget => widget.selection);

before(async () => {
  const channel = process.env.BROWSER_CHANNEL || (process.platform === "win32" ? "msedge" : "chrome");
  browser = await chromium.launch({channel, headless: true});
});
after(async () => browser?.close());
beforeEach(async () => {
  page = await browser.newPage({reducedMotion: "reduce"});
  page.setDefaultTimeout(5000);
  errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
});
afterEach(async () => {
  await page.close();
  assert.deepEqual(errors, []);
});

test("both storefronts preserve the 49 to 50 price break and print a single quote", async () => {
  await open();
  for (const shop of ["Pressfold", "Folio Press"]) {
    await button("Reset quote").click();
    const before = await select(".book").boundingBox();
    for (const [copies, total, average] of [[49, "$108.00", "$2.20"], [50, "$109.60", "$2.19"]]) {
      if (copies === 50) await button("Increase quantity").click();
      assert.equal(await text(".amount strong"), total);
      assert.equal(await text(".amount small"), average + " per copy");
      assert.equal(await text(".discount strong"), copies === 50 ? "−$0.40" : "");
      assert.ok(Math.abs((await select(".book").boundingBox()).width - before.width) < 2);
      await button("Print quote").click();
      assert.equal(await text(".proof .grand strong:last-child"), total);
      await page.evaluate(() => { window.print = () => { window.printCalled = true; }; });
      await button("Print or save PDF").click();
      assert.equal(await page.evaluate(() => window.printCalled), true);
      await page.emulateMedia({ media: "print" });
      assert.equal(await select(".printed .sheet").isVisible(), true);
      assert.equal(await select(".layout").isVisible(), false);
      assert.equal(await select(".proof").isVisible(), false);
      assert.equal(await text(".printed .imprint strong"), shop);
      assert.equal(await text(".printed .grand strong:last-child"), total);
      assert.match(await text(".printed dl"), new RegExp(`${copies} copies`));
      await page.emulateMedia({ media: "screen" });
      await page.keyboard.press("Escape");
    }
    await select(".switch").click();
    await select(".widget").waitFor();
    assert.equal(await text(".amount strong"), "$109.60");
  }
});

test("keyboard only editing, invalid entries and recovery", async () => {
  await open();
  for (let i = 0; i < 16 && !await select("input[type=radio]:focus").count(); i++) {
    await page.keyboard.press("Tab");
  }
  assert.equal(await select("input[type=radio]:focus").count(), 1);
  await page.keyboard.press("ArrowRight");
  assert.equal((await selection()).paper, "recycled");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  assert.equal(await page.getByRole("dialog", {name:"Page count"}).isVisible(), true);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  assert.equal(await select("#pages:focus").count(), 1);
  await page.keyboard.press("ArrowUp");
  assert.equal((await selection()).pages, "20");
  for (const [id, bad, good] of [["pages", "17", "16"], ["copies", "0", "51"], ["copies", "4.5", "50"]]) {
    await select("#" + id).fill(bad);
    assert.equal(await select("#" + id).getAttribute("aria-invalid"), "true");
    assert.ok((await text("#" + id + "-error")).length);
    assert.ok(await button("Print quote").isDisabled());
    assert.doesNotMatch(await text(".printed"), /\$/);
    await select("#" + id).fill(good);
    assert.ok(await button("Print quote").isEnabled());
  }
  await select("#copies").press("ArrowUp");
  assert.equal(await text(".amount strong"), "$121.32");
});

test("small and large viewports, guides, zoom and custom selection transfer", async () => {
  await setSize(360);
  await open();
  await button("Paper guide").click();
  assert.equal(await select(".stock-info").count(), 3);
  await button("Close").click();
  await page.getByRole("radio", { name: /Premium/ }).check();
  await select("#pages").fill("64");
  await select("#copies").fill("10000");
  await button("Expand preview").click();
  await button("Next view").click();
  assert.equal(await text(".carousel span"), "Inside spread");
  await button("Next view").click();
  assert.match(await text(".colophon"), /64 PP.*150 GSM.*10,000 COPIES/);
  await page.keyboard.press("Escape");
  await select(".layout .preview").waitFor();
  const expected = await selection();
  const total = await text(".amount strong");
  for (const shop of ["Folio Press", "Pressfold"]) {
    await select(".switch").click();
    await select(".widget").waitFor();
    assert.equal((await text(".brand")).trim(), shop);
    assert.deepEqual(await selection(), expected);
    assert.equal(await text(".amount strong"), total);
    for (const width of [320, 360, 390, 768, 820, 884, 1024, 1440]) {
      await setSize(width);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Overflow at ${width}`);
      assert.equal(await page.getByRole("button", {name:"Paper guide", exact:true}).count(), 1);
    }
    await setSize(360);
    await button("Print quote").click();
    assert.equal(await text(".proof .grand strong:last-child"), total);
    assert.ok(await select("dialog").evaluate(d => d.scrollWidth <= d.clientWidth));
    await button("Close").click();
  }
});

test("the shared rate file controls both embeds without leaking styles", async () => {
  const edited = readFileSync(resolve(project, "rates.js"), "utf8").replace("setupCents: 1000", "setupCents: 1500");
  await page.route("http://pressfold.test/**", route => {
    const name = new URL(route.request().url()).pathname.slice(1);
    if (name === "rates.js") return route.fulfill({contentType: "text/javascript", body: edited});
    if (!/^(assets\/)?[\w.-]+\.(html|css|js|woff2|svg|webp)$/.test(name)) return route.abort();
    return route.fulfill({path:resolve(project, name)});
  });
  for (const shop of ["index", "folio"]) {
    await page.goto(`http://pressfold.test/${shop}.html`);
    await select(".widget").waitFor();
    assert.equal(await text(".amount strong"), "$113.00");
    await button("Increase quantity").click();
    assert.equal(await text(".printed .grand strong:last-child"), "$114.60");
    const result = await page.evaluate(() => {
      const probe = document.createElement("button");
      probe.className = "primary";
      document.querySelector("header").append(probe);
      const style = getComputedStyle(probe);
      return [style.backgroundColor, style.height, document.querySelector(".choice")];
    });
    assert.deepEqual(result, ["rgba(0, 0, 0, 0)", "0px", null]);
  }
});

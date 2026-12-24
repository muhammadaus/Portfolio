const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');

for (const width of [375, 1280]) for (const [file, article, lang, evidenceName] of [
  ['index.html', 'spatial-locality-blog.html', 'en', 'Benchmark code — HL-Optimizer'],
  ['index_ja.html', 'spatial-locality-blog-ja.html', 'ja', 'ベンチマークのコード — HL-Optimizer'],
]) {
  test(`${file}: direct benchmark evidence is keyboard reachable at ${width}px`, async () => {
    const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
    try {
      const page = await browser.newPage({javaScriptEnabled: false, viewport: {width, height: 820}});
      await page.goto(pathToFileURL(resolve(__dirname, '..', file)).href);
      const card = page.locator('#projects article').filter({has: page.getByRole('heading', {name: 'PBF processing', exact: true})});
      const analysis = card.locator(`a[href="${article}"]`);
      const benchmark = card.getByRole('link', {name: evidenceName, exact: true});
      assert.equal(await benchmark.count(), 1, 'The PBF card should link directly to the public benchmark');
      assert.equal(await benchmark.getAttribute('href'), 'https://github.com/muhammadaus/HL-Optimizer');
      await analysis.focus();
      await page.keyboard.press('Tab');
      assert.equal(await benchmark.evaluate(link => link === document.activeElement), true);
      assert.notEqual(await benchmark.evaluate(link => getComputedStyle(link).outlineStyle), 'none');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await analysis.press('Enter');
      await page.waitForURL(pathToFileURL(resolve(__dirname, '..', article)).href, {timeout: 5000});
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
    } finally { await browser.close(); }
  });
}

for(const width of [375,1280]) for(const [file,other] of [['index.html','index_ja.html'],['index_ja.html','index.html']]) {
  test(`${file}: keyboard, project links and layout at ${width}px`, async()=>{
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
      const page = await browser.newPage({javaScriptEnabled:false, viewport:{width,height:820}});
      await page.goto(pathToFileURL(resolve(__dirname,'..',file)).href);
      await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
      assert.equal(await page.locator(':focus').getAttribute('id'),'home');
      await page.keyboard.press('Tab'); assert.match(await page.locator(':focus').getAttribute('href'),/^mailto:/);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
      for(const a of await page.locator('#projects a').all()) { await a.focus(); assert.ok(await a.isVisible()); assert.notEqual(await a.evaluate(el=>getComputedStyle(el).outlineStyle),'none'); }
      await page.locator(`nav a[href="${other}"]`).click(); assert.ok(page.url().endsWith(other));
    } finally {await browser.close();}
  });
}

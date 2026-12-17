const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');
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

const articles = [
  ['spatial-locality-blog.html', 'en', 'English', 'index.html'],
  ['spatial-locality-blog-ja.html', 'ja', '日本語', 'index_ja.html'],
];

for (const width of [375, 1280]) for (const [source, target] of [articles, [...articles].reverse()]) {
  const [file] = source;
  const [destination, language, label, home] = target;
  test(`${file}: translation link identifies its language at ${width}px`, async () => {
    const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
    try {
      const page = await browser.newPage({javaScriptEnabled: false, viewport: {width, height: 820}});
      await page.route(/^https?:/, route => route.abort());
      await page.goto(pathToFileURL(resolve(__dirname, '..', file)).href, {waitUntil: 'domcontentloaded'});
      const translation = page.getByRole('link', {name: label, exact: true});
      assert.equal(await translation.getAttribute('lang'), language, 'language of the link label');
      assert.equal(await translation.getAttribute('hreflang'), language, 'language of the target document');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      assert.ok(await translation.evaluate(link => link.matches(':focus-visible')));
      assert.notEqual(await translation.evaluate(link => getComputedStyle(link).outlineStyle), 'none');
      await Promise.all([page.waitForURL(`**/${destination}`, {waitUntil: 'domcontentloaded'}), page.keyboard.press('Enter')]);
      assert.equal(await page.locator('html').getAttribute('lang'), language);
      await page.locator(`a[href="${home}#blog"]`).click();
      assert.ok(page.url().endsWith(`${home}#blog`));
    } finally { await browser.close(); }
  });
}

for (const width of [375, 1280]) for (const [file] of articles) {
  test(`${file}: diagrams reserve space while loading at ${width}px`, async () => {
    const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
    let releaseImages;
    const imagesMayLoad = new Promise(resolve => { releaseImages = resolve; });
    try {
      const page = await browser.newPage({viewport: {width, height: 820}});
      const origin = 'http://portfolio.test';
      await page.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) return route.abort();
        if (route.request().resourceType() === 'image') await imagesMayLoad;
        return route.fulfill({path: resolve(__dirname, '..', `.${url.pathname}`)});
      });
      await page.goto(`${origin}/${file}`, {waitUntil: 'domcontentloaded'});
      const measure = () => page.locator('img.article-diagram').evaluateAll(images => images.map(img => ({
        top: img.getBoundingClientRect().top,
        height: img.getBoundingClientRect().height,
        naturalWidth: img.naturalWidth,
      })));
      const before = await measure();
      assert.equal(before.length, 2);
      assert.ok(before.every(img => img.naturalWidth === 0));
      releaseImages();
      await page.waitForLoadState('load');
      const after = await measure();
      assert.ok(after.every(img => img.naturalWidth > 0), 'both SVGs loaded');
      for (const [i, img] of after.entries()) {
        assert.ok(Math.abs(before[i].height - img.height) <= 1,
          `diagram ${i + 1} height changed from ${before[i].height}px to ${img.height}px`);
        assert.ok(Math.abs(before[i].top - img.top) <= 1, `diagram ${i + 1} moved vertically`);
      }
    } finally { releaseImages(); await browser.close(); }
  });
}

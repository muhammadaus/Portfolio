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

for (const width of [375, 1280]) {
  for (const [file, lang, name] of [
    ['index.html', 'en', 'Back to Engineering notes'],
    ['index_ja.html', 'ja', '技術ノートに戻る（日本語）'],
  ]) {
    test(`Agents article: keyboard return to ${lang} writing at ${width}px`, async () => {
      const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
      try {
        const page = await browser.newPage({javaScriptEnabled: false, viewport: {width, height: 820}});
        const home = pathToFileURL(resolve(__dirname, '..', file)).href;
        await page.goto(home);
        await page.locator('#blog a[href="agents-blog.html"]').press('Enter');
        await page.waitForURL('**/agents-blog.html');

        const back = page.getByRole('link', {name, exact: true});
        assert.equal(await back.count(), 1, `missing ${lang} return link`);
        if (lang === 'ja') assert.equal(await back.getAttribute('lang'), 'ja');
        await page.keyboard.press('Tab');
        if (lang === 'ja') await page.keyboard.press('Tab');
        assert.ok(await back.evaluate(link => link === document.activeElement));
        assert.notEqual(await back.evaluate(link => getComputedStyle(link).outlineStyle), 'none');
        await page.keyboard.press('Enter');
        await page.waitForURL(`${home}#blog`);
        assert.equal(await page.locator(':target').getAttribute('id'), 'blog');
      } finally {
        await browser.close();
      }
    });
  }
}

test('Agents article: main landmark contains the article heading', async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({javaScriptEnabled: false});
    await page.goto(pathToFileURL(resolve(__dirname, '..', 'agents-blog.html')).href);
    const main = page.getByRole('main');
    assert.equal(await main.count(), 1, 'missing a unique main landmark');
    assert.equal(await main.getByRole('heading', {level: 1, name: /^Autonomous Agents:/}).count(), 1);
  } finally {
    await browser.close();
  }
});

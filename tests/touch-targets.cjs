const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');

for (const file of ['index.html', 'index_ja.html']) {
  for (const width of [320, 375, 1280]) {
    test(`${file}: navigation and contact links have 44px targets at ${width}px`, async () => {
      const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
      try {
        const page = await browser.newPage({javaScriptEnabled: false, viewport: {width, height: 820}});
        await page.goto(pathToFileURL(resolve(__dirname, '..', file)).href);
        const targets = await page.locator('nav a, .actions a').evaluateAll(links => links.map(link => {
          const box = link.getBoundingClientRect();
          return {text: link.textContent, width: box.width, height: box.height};
        }));
        assert.equal(targets.length, 10);
        for (const target of targets) {
          assert.ok(target.width >= 44 && target.height >= 44,
            `${target.text}: expected at least 44×44, got ${target.width}×${target.height}`);
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no horizontal overflow');
        // Tap the newly enlarged bottom edge, not just the original text.
        const projects = page.locator('nav a[href="#projects"]');
        const box = await projects.boundingBox();
        await projects.click({position: {x: box.width / 2, y: box.height - 2}});
        assert.ok(page.url().endsWith('#projects'));
      } finally {
        await browser.close();
      }
    });
  }
}

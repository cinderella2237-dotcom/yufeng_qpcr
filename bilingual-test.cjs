// Optional browser test. Install playwright-core and Chrome or Edge, then run
// node bilingual-test.cjs. Set BROWSER_PATH to use a specific Chromium browser.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

async function launch() {
  if (process.env.BROWSER_PATH) return chromium.launch({ executablePath: process.env.BROWSER_PATH });
  const channels = process.platform === 'win32' ? ['msedge', 'chrome'] : ['chrome', 'msedge'];
  try {
    return await chromium.launch({ channel: channels[0] });
  } catch {
    return chromium.launch({ channel: channels[1] });
  }
}

async function test(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('dialog', (dialog) => dialog.accept());
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href);
  const first = (selector) => page.locator(selector).first();
  const text = (selector) => first(selector).textContent();
  const language = (code) => page.selectOption('#language-switch', code);
  const snapshot = () =>
    page.evaluate(() => ({
      fields: Array.from(
        document.querySelectorAll('input, select:not(#language-switch), textarea'),
        (el) => el.value,
      ),
      run: document.querySelector('[data-run][aria-pressed=true]').dataset.run,
      outputHidden: document.querySelector('#output').hidden,
      values: Array.from(document.querySelectorAll('#resultRows b'), (el) => el.textContent),
    }));

  assert.equal(await first('html').getAttribute('lang'), 'en');
  assert.equal(await first('[data-field=ct]').inputValue(), '');
  await language('zh');
  assert.match(await first('html').getAttribute('lang'), /^zh/);
  assert.match(await text('#guide-title'), /操作/);
  await page.click('#calculate');
  assert.match(await text('#error'), /内参/);
  await page.click('#example');
  await page.click('#calculate');
  assert.equal(await first('#output').isVisible(), true);
  assert.equal(await first('#runColumn').isVisible(), false);
  assert.equal(await text('#graphpadTables tbody th'), '结果');
  assert.equal((await first('#graphpad0').inputValue()).split('\n').length, 2);
  assert.match(await text('#resultRows'), /上调/);
  const single = await snapshot();
  await language('en');
  assert.deepEqual(await snapshot(), single);
  assert.match(await text('#resultRows'), /Upregulated/);
  assert.equal(await text('#graphpadTables tbody th'), 'Result');

  await page.selectOption('#mode', '3');
  await page.click('#example');
  // Names that also occur in the interface must remain literal, even in tables.
  await first('[data-field=group]').fill('Group');
  for (let run = 0; run < 3; run++) {
    await page.click(`[data-run="${run}"]`);
    for (const field of await page.locator('[data-field=name][data-idx="0"]').all()) {
      await field.fill('Reference');
    }
  }
  await page.click('#applyRange');
  await page.click('#calculate');
  assert.equal(await text('#error'), '');
  assert.equal(await first('#summaryCard').isVisible(), true);
  const triple = await snapshot();
  const english = await text('#output');
  const matrix = (await first('#graphpad0').inputValue()).split('\n').map((row) => row.split('\t'));
  assert.deepEqual(matrix[0], ['Group', 'treatment1', 'treatment2']);
  assert.equal(matrix.length, 4);
  assert.ok(matrix.slice(1).every((row) => row.length === 3 && row.every((x) => Number(x) > 0)));

  await language('zh');
  assert.deepEqual(await snapshot(), triple);
  assert.equal(await text('#control option:checked'), 'Group');
  assert.equal(await text('#summaryRows td'), 'Group');
  assert.equal(await text('#resultRows td:nth-child(2)'), 'Group');
  assert.equal(await text('#graphpadTables thead th:nth-child(2)'), 'Group');
  assert.match(await text('#graphpadTables h4'), /Reference/);
  assert.match(await text('#summaryRows'), /下调/);
  assert.match(await text('#runLabel'), /实验\s*3/);
  assert.match(await text('#resultRows td'), /实验\s*1/);
  assert.match(await text('#graphpadTables tbody th'), /实验\s*1/);
  assert.match(await text('#chart'), /实验\s*1/);
  await language('en');
  assert.deepEqual(await snapshot(), triple);
  assert.equal(await text('#output'), english);
  assert.equal(await text('#graphpadTables tbody th'), 'Experiment 1');

  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const locale of ['en', 'zh']) {
      await language(locale);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'The page should fit the viewport. Wide tables may scroll inside their containers.',
      );
    }
  }
  await page.selectOption('#mode', '1');
  await page.click('details summary');
  await first('#paste').fill('control,Invalid,GAPDH,24');
  await page.click('#pasteButton');
  assert.match(await text('#error'), /导入失败.*内参.*目的基因/);
  await language('en');
  assert.match(await text('#error'), /Import failed.*Reference or Target/);
  await first('#paste').fill('分组,类型,基因,Ct\nGroup,内参,GAPDH,24\n,目的基因,A,25\n,目的基因,B,26');
  await page.click('#pasteButton');
  await language('zh');
  await page.click('#calculate');
  assert.equal(await text('#error'), '');
  assert.equal(await first('#graphpad0').inputValue(), 'Group\n1');
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await launch();
  try {
    await test(await browser.newPage());
    console.log('Passed bilingual browser tests for single and three-experiment modes.');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

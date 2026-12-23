// UI polish round 2 (0.339): Add a task card, Settings icons, Journal order, Vision tidy.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

test('⑩ phone add sheet: Task · Note · List · ··· and Where / When / Estimate in one card', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.habits = true; save(); applySettings(); goHome(); render(); document.getElementById('addBtn').click(); });
  await expect(page.locator('#addKinds [data-ak]:visible')).toHaveCount(3);
  await page.locator('[data-akmore]').click();
  await expect(page.locator('#addKinds [data-ak]:visible')).toHaveCount(5);
  await page.locator('[data-ak="habit"]').click();
  await expect(page.locator('#addKinds [data-ak]:visible')).toHaveCount(4);      // the chosen extra stays in view
  await page.locator('[data-ak="task"]').click();
  const rows = await page.locator('#adCard .ad-row').evaluateAll(r => r.map(x => getComputedStyle(x).display));
  expect(rows).toEqual(['flex', 'flex']);
  noErrors(errs);
});

test('⑬ settings: an icon tile on every row (phone and computer)', async ({ page }) => {
  for (const w of [390, 1300]) {
    await page.setViewportSize({ width: w, height: 860 });
    const errs = await openApp(page);
    await page.evaluate(() => openSettings());
    expect(await page.locator('#setIn .cat .cat-ic').count()).toBe(await page.locator('#setIn .cat').count());
    noErrors(errs);
  }
});



test('⑭ computer: Journal puts today first and the month on the right', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.journal = true; save(); applySettings(); openJournal(); });
  const [d, c] = await Promise.all([page.locator('#journalPg .jr-r').boundingBox(), page.locator('#journalPg .jr-l').boundingBox()]);
  expect(d.x).toBeLessThan(c.x);
  noErrors(errs);
});


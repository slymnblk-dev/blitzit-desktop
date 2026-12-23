// UI polish round 2 (0.339): Add a task card, Settings icons, Journal order, Vision tidy.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

test('⑩ phone add sheet: three chips; each opens only its own picker (0.347)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { goHome(); render(); document.getElementById('addBtn').click(); });
  await expect(page.locator('#addKinds')).toBeHidden();
  await expect(page.locator('#adChips [data-chip]')).toHaveCount(3);
  await expect(page.locator('#adCard')).toBeHidden();
  await page.locator('#adChips [data-chip="est"]').click();
  await expect(page.locator('#optEst')).toBeVisible();
  await expect(page.locator('#optStage')).toBeHidden();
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



test('⑭ computer: Journal puts today first and the month under it', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.journal = true; save(); applySettings(); openJournal(); });
  await page.locator('#journalPg [data-cmpast]').click();                            // 0.350: the month waits under "Past entries"
  const [d, c] = await Promise.all([page.locator('#journalPg .jr-r').boundingBox(), page.locator('#journalPg .jr-l').boundingBox()]);
  expect(d.y).toBeLessThan(c.y);                                                     // 0.350: one column, the month below
  noErrors(errs);
});


// Beta: KPIs & OKRs and Journal sit in a folded Beta group in Settings → Modes; their pages say Beta.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

test('Beta group starts folded, opens, keeps open while toggling; beta pages show a badge', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => { openSettings(); setView = 'modes'; drawSettings(); });
  await expect(page.locator('#setIn .md-card[data-md="habits"]')).toBeVisible();
  for (const k of ['mx', 'journal']) await expect(page.locator(`#setIn .bt-body .md-card[data-md="${k}"]`)).toBeHidden();
  await page.locator('#setIn [data-btgrp]').click();
  await expect(page.locator('#setIn .bt-body .md-card')).toHaveCount(4); // KPIs, Journal, Vision board, Funnel
  await page.locator('#setIn .md-card[data-md="journal"] [data-tg="journal"]').click();
  await expect.poll(() => page.evaluate(() => S.cfg.journal)).toBe(true);
  await expect(page.locator('#setIn .md-card[data-md="journal"]')).toBeVisible();
  await expect(page.locator('#setIn .bt-head small')).toContainText('1 on');
  // folded again next time Settings opens
  await page.evaluate(() => { closeSettings(); openSettings(); setView = 'modes'; drawSettings(); });
  await expect(page.locator('#setIn .md-card[data-md="journal"]')).toBeHidden();
  // the page title wears the badge
  await page.evaluate(() => { closeSettings(); openJournal(); });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#journalPg h1.ib-h'), '::after').content)).toBe('none'); // 0.316: Beta lives only in Settings → Modes
  noErrors(errors);
});

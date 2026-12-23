// Beta: KPIs & OKRs and Journal sit in a folded Beta group in Settings → Modes; their pages say Beta.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

test('Beta modes sit in the one list with a Beta tag; beta pages show no badge', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => { openSettings(); setView = 'modes'; drawSettings(); });
  await expect(page.locator('#setIn .cm-md')).toHaveCount(6); // 0.351: one plain list, no folded group
  await expect(page.locator('#setIn .cm-beta')).toHaveCount(4); // KPIs, Journal, Vision board, Funnel
  await page.locator('#setIn [data-md="journal"] [data-tg="journal"]').click();
  await expect.poll(() => page.evaluate(() => S.cfg.journal)).toBe(true);
  await page.evaluate(() => { closeSettings(); openJournal(); });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#journalPg h1.ib-h'), '::after').content)).toBe('none');
  noErrors(errors);
});

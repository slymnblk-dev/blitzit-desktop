// 0.355 QA: computer Funnel keeps readable tasks; computer Home stays calm when only the computer view redraws.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

for (const [width, height] of [[1100, 780], [1400, 900]]) {
  test(`${width}px: Funnel tasks are readable and Home stays calm after opening it`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = await openApp(page);
    await page.evaluate(() => { Object.assign(S.cfg, { funnel: true, motion: false }); save(); applySettings(); render(); });
    const day = await page.locator('#dHome .cm-hd h1').textContent();
    await page.evaluate(() => { fnFromTpl(FN_TPL[0]); openFunnel(); });
    const panel = await page.locator('#fnIn .fn-panel').boundingBox();
    expect(panel.width).toBeGreaterThan(280);
    await page.evaluate(() => closeFunnel());
    await expect(page.locator('#dHome .cm-hd h1')).toHaveText(day);
    await expect(page.locator('#dHome .cm-go .td-sun')).toBeVisible();
    noErrors(errors);
  });
}

test('turning the screen with the Funnel open switches between the one-step and full view', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  const errors = await openApp(page);
  await page.evaluate(() => { Object.assign(S.cfg, { funnel: true, motion: false }); save(); applySettings(); render(); fnFromTpl(FN_TPL[0]); openFunnel(); });
  await expect(page.locator('#fnIn .cm-num')).toBeVisible();
  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(page.locator('#fnIn .fn-bars')).toBeVisible();
  await page.setViewportSize({ width: 820, height: 1180 });
  await expect(page.locator('#fnIn .cm-num')).toBeVisible();
  noErrors(errors);
});

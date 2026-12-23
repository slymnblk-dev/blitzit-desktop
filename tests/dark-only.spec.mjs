// 0.354: the app is dark only. A light device, or a saved "light" choice, still gets the dark app and there is no switch.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

for (const [name, width, height] of [['phone', 390, 844], ['computer', 1400, 900]]) {
  test(`${name}: a light device with a saved light choice still gets dark, with no switch anywhere`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: 'light' });
    const errors = await openApp(page);
    await page.evaluate(() => { S.cfg.theme = 'light'; save(); });
    await page.reload();
    await page.waitForFunction(() => typeof S === 'object');
    const look = () => page.evaluate(() => [S.cfg.theme, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.documentElement).colorScheme, document.querySelector('meta[name="theme-color"]').content]);
    expect(await look()).toEqual([undefined, 'rgb(14, 15, 18)', 'dark', '#0E0F12']);
    await page.evaluate(() => openSettings());
    await expect(page.locator('[data-tt], [data-qk="theme"]')).toHaveCount(0);
    await expect(page.locator('#setIn')).not.toContainText(/light|dark mode/i);
    await page.evaluate(() => { setView = 'appearance'; drawSettings(); });
    await expect(page.locator('#setIn')).not.toContainText(/light|dark mode/i);
    noErrors(errors);
  });
}

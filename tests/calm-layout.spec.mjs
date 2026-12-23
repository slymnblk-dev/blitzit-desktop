import { test, expect } from '@playwright/test';
import { openApp } from './helpers.mjs';

// 0.353: the week circles broke onto two lines on phones, so ticks sat under the wrong day
for (const width of [320, 360, 390]) {
  test(`habit week keeps every day under its letter at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await openApp(page);
    await page.evaluate(() => {
      S.cfg.habits = true; S.habits = [{ id: 'h1', name: 'Meditate', icon: '🏃', days: [0, 1, 2, 3, 4, 5, 6], log: {}, created: Date.now() - 30 * 864e5 }];
      save(); openRhythm();
    });
    const cells = page.locator('#rhythmPg .hg-c');
    await expect(cells).toHaveCount(7);
    const boxes = await cells.evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: Math.round(r.y) }; }));
    expect(new Set(boxes.map(b => b.y)).size).toBe(1);
    boxes.forEach((b, i) => { if (i) expect(b.x).toBeGreaterThan(boxes[i - 1].x); });
  });
}

test('phone Vision shows the year under the title, and it opens the boards', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openApp(page);
  await page.evaluate(() => { S.cfg.vision = true; openVision(); });
  await expect(page.locator('#vbIn .vb-head .vb-sub #vbYearBtn')).toBeVisible();
  await page.locator('#vbYearBtn').click();
  await expect(page.locator('#vbIn .vb-ym')).toBeVisible();
});

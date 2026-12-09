// UI polish round 3 (0.340+): canvas rows 17–28. The Classic board itself is guarded by desk-polish ④ and by tools/shots.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

const seedHome = () => {
  S.cfg.habits = true; S.cfg.goals = true; S.cfg.routines = true;
  const k = today();
  S.habits = ['Drink water', 'Read 10 pages', 'Walk'].map((n, i) => ({ id: 'h' + i, name: n, e: '', space: null, days: [0, 1, 2, 3, 4, 5, 6], done: i ? {} : { [k]: 1 }, created: Date.now() - 864e6 }));
  S.goals = [{ id: 'g1', name: 'Run a half marathon', e: '', space: null, why: '', due: '', created: Date.now(), star: true, ms: [{ id: 'm1', t: '10 km', done: true }, { id: 'm2', t: '15 km', done: false }] }];
  save(); applySettings(); goHome(); render();
};

test('⑰ phone Home: Also today is one card by default — goal ring with what is next, habit ticks you can tap; spaces are two-up tiles', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(seedHome);
  const card = page.locator('#homeView .also-in');
  await expect(card.locator('.ns-card .dh-ring')).toHaveCount(1);
  await expect(card.locator('.ns-card')).toContainText('Next: 15 km');
  await expect(card.locator('.hw-ticks .hw-tk')).toHaveCount(3);
  await expect(card.locator('.hw-ticks .hw-tk.on')).toHaveCount(1);
  await card.locator('.hw-ticks .hw-tk:not(.on)').first().click();
  await expect.poll(() => page.evaluate(() => S.habits.filter(h => h.done[today()]).length)).toBe(2);
  await expect(card.locator('.hw-ticks .hw-tk.on')).toHaveCount(2);
  const [a, b] = await page.locator('#homeView .sp-row').evaluateAll(r => r.slice(0, 2).map(x => x.getBoundingClientRect().top));
  expect(Math.abs(a - b)).toBeLessThan(2);                                       // side by side
  await expect(page.locator('#homeView .sp-row .sp-bar').first()).toBeVisible();
  noErrors(errs);
});

test('⑰ a habits style picked before (one at a time) is kept', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.hwStyle = 'one'; save(); });
  await page.evaluate(seedHome);
  await expect(page.locator('#homeView .also-in .hw-one')).toHaveCount(1);
  await expect(page.locator('#homeView .hw-ticks')).toHaveCount(0);
  noErrors(errs);
});

test('⑱ computer Home: goal and habits are cards side by side; habits tick right there; the hero names what comes next', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  const errs = await openApp(page);
  await page.evaluate(seedHome);
  const cards = page.locator('#dHome .cm-grid .cm-card');
  expect(await cards.count()).toBeGreaterThanOrEqual(2);
  const [a, b] = await cards.evaluateAll(c => c.slice(0, 2).map(x => x.getBoundingClientRect().top));
  expect(Math.abs(a - b)).toBeLessThan(2);
  await page.locator('#dHome .cm-hab .cm-hb:not(.on)').first().click();
  await expect.poll(() => page.evaluate(() => S.habits.filter(h => h.done[today()]).length)).toBe(2);
  await expect(page.locator('#dHome .cm-up .cm-ut small')).toContainText('then');
  noErrors(errs);
});

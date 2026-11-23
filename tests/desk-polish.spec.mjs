// 0.335 Desktop polish: ② spaces above modes, quieter mode rows, folding works on mode pages too;
// ③ one page shell (same width + title size, one calm empty card); ④ calmer Today column + calm Win-the-day button
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';
test.use({ viewport: { width: 1440, height: 900 } });
const on = page => page.evaluate(() => { Object.assign(S.cfg, { ui: 'flow', habits: true, goals: true, mx: true, wins: true }); save(); applySettings(); render() });

test('② sidebar: Spaces come before Modes, mode rows are shorter, and a folded section stays folded on a mode page', async ({ page }) => {
  const errs = await openApp(page); await on(page);
  const labels = await page.locator('#sLists > .s-lbl2 .s-name').allTextContents();
  expect(labels.indexOf('Spaces')).toBeLessThan(labels.indexOf('Modes'));
  const h = s => page.locator(`#sLists .sb-sec[data-sb="${s}"] .s-list`).first().evaluate(e => e.getBoundingClientRect().height);
  expect(await h('modes')).toBeLessThan(await h('spaces'));
  await page.locator('#sLists .sb-lbl[data-sbk="spaces"]').click();
  await expect(page.locator('#sLists .sb-sec[data-sb="spaces"]')).toHaveClass(/shut/);
  await page.evaluate(() => openRhythm());
  await expect(page.locator('#rhythmPg')).toHaveClass(/on/);
  await expect(page.locator('#sLists .sb-sec[data-sb="spaces"]')).toHaveClass(/shut/);           // was lost before 0.335
  await expect(page.locator('#sLists .sb-sec[data-sb="modes"] .sb-sec')).toHaveCount(0);          // never wrapped twice
  await expect(page.locator('#sLists .sb-lbl[data-sbk="modes"] .sb-meta')).toHaveCount(1);
  noErrors(errs);
});

test('③ Habits, Goals and Metrics share one width and title size; empty states are one calm card', async ({ page }) => {
  const errs = await openApp(page); await on(page);
  const shell = [];
  for (const [open, pg, h] of [['openRhythm', '#rhythmPg', '.hp-h'], ['openGoals', '#goalsPg', '.ib-h,.hp-h'], ['openMetrics', '#metricsPg', '.mt2-h,.hp-h']]) {
    await page.evaluate(f => window[f](), open); await expect(page.locator(pg)).toHaveClass(/on/);
    shell.push(await page.evaluate(([pg, h]) => { const i = document.querySelector(pg + ' .ib-in').getBoundingClientRect(), t = document.querySelector(pg + ' h1'); return [Math.round(i.width), Math.round(i.x), getComputedStyle(t).fontSize] }, [pg, h]));
  }
  expect(new Set(shell.map(s => s.join('|'))).size).toBe(1);
  expect(shell[0][2]).toBe('44px');
  await page.evaluate(() => openRhythm());
  await expect(page.locator('#rhythmPg .hp-sub')).toHaveText('Small things, every day');
  const card = await page.locator('#rhythmPg .rh-empty').evaluate(e => { const c = getComputedStyle(e), b = getComputedStyle(e.querySelector('.primary')); return [c.borderTopStyle, b.backgroundColor === getComputedStyle(document.body).color || b.backgroundColor] });
  expect(card[0]).toBe('none');
  await page.locator('#rhythmPg .rh-empty .primary').click();                                       // still opens the new-habit sheet
  await expect(page.locator('.sheet.on, .sheet.open, [class*="sheet"].on').first()).toBeVisible();
  noErrors(errs);
});

test('④ Today column: thin frame, Win the day is a calm neutral button (not coral) in dark and light', async ({ page }) => {
  const errs = await openApp(page); await on(page);
  for (const theme of ['dark', 'light']) {
    await page.evaluate(t => { S.cfg.theme = t; save(); applySettings(); goHome(); render(); openSpace(S.spaces[0].id) }, theme);
    const go = page.locator('#colGo'); await expect(go).toBeVisible();
    const [bg, text, frame] = await page.evaluate(() => [getComputedStyle($('colGo')).backgroundColor, getComputedStyle(document.body).color, getComputedStyle(document.querySelector('.col[data-s="today"]')).boxShadow]);
    expect(bg).toBe(text);                                    // button = text colour (white in dark, ink in light)
    expect(frame).toMatch(/0px 0px 0px 1px inset/);
  }
  noErrors(errs);
});

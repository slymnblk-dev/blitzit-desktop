// Polish pass (0.316): the full review. There is one design.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

const phone = page => page.setViewportSize({ width: 390, height: 844 });
const desk = page => page.setViewportSize({ width: 1400, height: 900 });
const setUi = (page, ui, extra = {}) => page.evaluate(([ui, x]) => { S.cfg.ui = ui; Object.assign(S.cfg, x); save(); applySettings(); goHome(); render(); }, [ui, extra]);
const todayTask = page => page.evaluate(() => { const t = S.tasks.find(x => shown(x) && x.stage !== 'done'); t.stage = 'today'; save(); render(); return t.id; });

test('① Home on phones: extra modes in Settings, tab names under icons', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await todayTask(page);
  for (const ui of ['classic']) {
    await setUi(page, ui, { habits: true });
    await setUi(page, ui, { habits: true, vision: true, journal: true, inbox: true });
    await expect(page.locator('#modesBtn')).toBeHidden();
    await page.evaluate(() => openSettings());
    await expect(page.locator('#setIn .cm-chip').first()).toBeVisible();
    await page.evaluate(() => closeSettings());
    await expect(page.locator('.tb .tb-l').first()).toBeVisible();
  }
  await expect(page.locator('#homeView .td-card')).toBeVisible();
  noErrors(errors);
});


test('③ One page header: no tagline eyebrows, no Beta badge on page titles (Beta stays in Settings → Modes)', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await setUi(page, 'classic', { habits: true, journal: true });
  await page.evaluate(() => openInbox());
  await expect(page.locator('#ibIn .ib-eye')).toHaveCount(0);
  await page.evaluate(() => hbOpenHabits());
  await expect(page.locator('#rhIn .hp-eye')).toHaveCount(0);
  await page.evaluate(() => openJournal());
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#journalPg h1.ib-h'), '::after').content)).toBe('none');
  await page.evaluate(() => { openSettings(); });
  await expect(page.locator('#setIn .set-eye')).toHaveCount(0);
  await page.evaluate(() => { setView = 'modes'; drawSettings(); });
  await expect(page.locator('#setIn .cm-beta').first()).toHaveText('Beta');
  noErrors(errors);
});

test('⑥ One empty state: Habits uses the same card as Metrics (no dashed box, no lone button)', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  for (const ui of ['classic']) {
    await setUi(page, ui, { habits: true });
    await page.evaluate(() => hbOpenHabits());
    const st = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('#rhythmPg .rh-empty')); return [c.borderStyle, c.borderRadius, c.backgroundColor !== 'rgba(0, 0, 0, 0)']; });
    expect(st).toEqual(['none', '22px', true]);
  }
  noErrors(errors);
});

test('⑦ Search dims the page behind it (one layer); tapping the dim area closes it', async ({ page }) => {
  for (const vp of [[390, 844], [1400, 900]]) {
    await page.setViewportSize({ width: vp[0], height: vp[1] });
    const errors = await openApp(page);
    await setUi(page, 'classic');
    await page.evaluate(() => { openSpace(S.spaces[0].id); render(); openSearch(); });
    await expect(page.locator('#srch.on')).toBeVisible();
    const dim = await page.evaluate(() => [getComputedStyle(document.body, '::before').backgroundColor, getComputedStyle(document.body, '::after').opacity]);
    expect(dim[0]).toMatch(/rgba\(8, 9, 12, 0\.(48|2)\)/);
    if (vp[0] < 1100) expect(dim[1]).toBe('0');
    await page.mouse.click(vp[0] / 2, vp[1] - 200);
    await expect(page.locator('#srch.on')).toHaveCount(0);
    noErrors(errors);
  }
});


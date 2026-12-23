// Polish pass (0.316): the full review. There is one design.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

const phone = page => page.setViewportSize({ width: 390, height: 844 });
const desk = page => page.setViewportSize({ width: 1400, height: 900 });
const setUi = (page, ui, extra = {}) => page.evaluate(([ui, x]) => { S.cfg.ui = ui; Object.assign(S.cfg, x); save(); applySettings(); goHome(); render(); }, [ui, extra]);
const todayTask = page => page.evaluate(() => { const t = S.tasks.find(x => shown(x) && x.stage !== 'done'); t.stage = 'today'; save(); render(); return t.id; });

test('① Home on phones: theme switch on top (left of the modes button), tab names under icons', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await todayTask(page);
  for (const ui of ['classic']) {
    await setUi(page, ui, { habits: true });
    await expect(page.locator('#ttPhone')).toBeVisible();                            // 0.318: the theme switch is back, left of the modes button
    const x = id => page.locator(id).evaluate(e => e.getBoundingClientRect().left);
    await setUi(page, ui, { habits: true, vision: true, journal: true, inbox: true });   // more modes than tabs: the modes button shows
    await expect(page.locator('#modesBtn')).toBeVisible();
    expect(await x('#ttPhone')).toBeLessThan(await x('#modesBtn'));
    expect(await x('#modesBtn')).toBeLessThan(await x('#setBtn'));
    await expect(page.locator('.tb .tb-l').first()).toBeVisible();
  }
  await expect(page.locator('#homeView .td-head')).toBeVisible();
  await desk(page);                                                                  // computers keep the theme switch
  await expect(page.locator('.tt-btn:visible').first()).toBeVisible();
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
  await expect(page.locator('#setIn .bt-tag')).toHaveText('Beta');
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

test('Light/dark switch (0.319): colour fades are off during the circle, then everything is back to normal', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await page.evaluate(() => { S.cfg.motion = true; save(); goHome(); render(); });
  const t0 = await page.evaluate(() => S.cfg.theme || modeNow());
  const mid = await page.evaluate(() => new Promise(res => { document.getElementById('ttPhone').click();
    setTimeout(() => { const c = document.querySelector('.sp-row,.td-card'); res([document.documentElement.classList.contains('tt-anim') || typeof document.startViewTransition !== 'function', c ? getComputedStyle(c).transitionDuration : '0s']); }, 60); }));
  if (mid[0] === true && await page.evaluate(() => typeof document.startViewTransition === 'function')) expect(mid[1].split(',').every(d => d.trim() === '0s')).toBe(true);
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('tt-anim'))).toBe(false);
  expect(await page.evaluate(() => S.cfg.theme)).not.toBe(t0);
  noErrors(errors);
});

test('Light/dark switch (0.320): the phone status bar colour fades along with the circle instead of jumping first', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await page.evaluate(() => { S.cfg.motion = true; save(); goHome(); render(); });
  const bars = await page.evaluate(() => new Promise(res => { const m = () => document.querySelector('meta[name="theme-color"]').getAttribute('content'); const o = [m()];
    document.getElementById('ttPhone').click(); setTimeout(() => o.push(m()), 260); setTimeout(() => { o.push(m()); res(o); }, 900); }));
  expect(bars[1]).not.toBe(bars[0]);                                                 // already moving…
  expect(bars[1]).not.toBe(bars[2]);                                                 // …but not jumped to the end
  expect(bars[2]).toMatch(/^#/);                                                     // ends exactly on the theme's colour
  noErrors(errors);
});

test('Light mode QA (0.321): no black selected chips, white text on the accent button, Save note uses the accent; dark mode unchanged', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  const dark = c => { const m = c.match(/\d+/g).map(Number); return m[0] < 60 && m[1] < 60 && m[2] < 60; };
  for (const ui of ['classic', 'flow']) {
    await page.evaluate(ui => { Object.assign(S.cfg, { ui, theme: 'light', motion: false }); save(); applySettings(); goHome(); nwPick('task'); }, ui);
    expect(await page.evaluate(() => document.documentElement.dataset.lm)).toBe('light');
    const sel = await page.locator('#addSheet .opt.on:visible, #addKinds [data-ak].on').evaluateAll(b => b.map(x => getComputedStyle(x).backgroundColor));
    expect(sel.length).toBeGreaterThan(0);
    expect(sel.some(dark)).toBe(false);                                                  // no heavy black pills
    await page.locator('#newTitle').fill("Let's test");
    expect(await page.evaluate(() => getComputedStyle(document.getElementById('saveBtn')).color)).toBe('rgb(255, 255, 255)');
    await page.evaluate(() => { closeSheets(); nwPick('note'); });
    expect(dark(await page.evaluate(() => getComputedStyle(document.getElementById('saveBtn')).backgroundColor))).toBe(false);
    await page.evaluate(() => closeSheets());
  }
  await page.evaluate(() => { Object.assign(S.cfg, { ui: 'classic', theme: 'dark' }); save(); applySettings(); goHome(); nwPick('task'); });
  await page.locator('#newTitle').fill('Dark');
  expect(await page.evaluate(() => getComputedStyle(document.getElementById('saveBtn')).color)).toBe('rgb(15, 16, 19)'); // dark mode keeps dark text on coral
  noErrors(errors);
});

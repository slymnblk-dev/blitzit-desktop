// Phone Home: Today, one "Also today" card, Spaces; a bottom tab bar (Home · Inbox · Habits, +) once a mode is on.
// Inside a space the space's own bar stays; computers keep the sidebar.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

test('phone Home: Also today card, Spaces, tab bar that moves between pages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => {
    S.cfg.habits = true; S.cfg.wHabits = true; S.cfg.hwStyle = 'one'; S.cfg.homeAlso = 'list';
    S.habits = [{ id: 'h1', name: 'Drink water', e: '', space: null, days: [0, 1, 2, 3, 4, 5, 6], done: {}, created: Date.now() }];
    S.tasks.push({ id: 91, title: 'Renew passport', stage: 'backlog', list: null, est: 30, subs: [], notes: '', repeat: 'none', inbox: true, created: Date.now() });
    save(); applySettings(); goHome();
  });
  // Home: Today, then Also today (next habit), then Spaces; no big Add task button
  await expect(page.locator('.app .also .hw-one')).toContainText('Drink water');
  await expect(page.locator('.app .sec-h')).toHaveText(['Also today', 'Spaces']);
  await expect(page.locator('#addBtn')).toBeHidden();
  // icons only, named for screen readers; the + sits in the middle
  expect(await page.locator('#tabBar .tb').evaluateAll(b => b.map(x => x.getAttribute('aria-label')))).toEqual(['Home', 'Inbox', 'Habits']);
  await expect(page.locator('#tabBar .tb .tb-l').first()).toBeVisible(); // Floating: small names under the icons (0.316)
  await expect(page.locator('#tbInbox .tb-n')).toHaveText('1');
  // Floating (default): a pill of tabs, the + on its own after it; With labels: names under the icons, the + in the middle
  expect(await page.locator('#tbIn button').evaluateAll(b => b.map(x => x.id))).toEqual(['tbHome', 'tbInbox', 'tbHabits', 'tbAdd']);
  await expect(page.locator('#tbIn .tb-pill .tb')).toHaveCount(3);
  await page.evaluate(() => setCfg('navStyle', 'labels'));
  expect(await page.locator('#tbIn > button').evaluateAll(b => b.map(x => x.id))).toEqual(['tbHome', 'tbInbox', 'tbAdd', 'tbHabits']);
  await expect(page.locator('#tbHome .tb-l')).toBeVisible();
  await page.evaluate(() => setCfg('navStyle', 'float'));
  await expect(page.locator('#tbHome')).toHaveAttribute('aria-current', 'page');
  // Done on the habit row ticks it (and turns coral)
  await page.locator('.app .also .hw-done').click();
  expect(await page.evaluate(() => !!S.habits[0].done[today()])).toBe(true);
  // tabs: one page at a time
  await page.locator('#tbInbox').click();
  await expect(page.locator('#inboxPg')).toHaveClass(/on/);
  await expect(page.locator('#tbInbox')).toHaveAttribute('aria-current', 'page');
  await page.locator('#tbHabits').click();
  await expect(page.locator('#rhythmPg')).toHaveClass(/on/);
  expect(await page.evaluate(() => ibOn)).toBe(false);
  // + on Habits starts a habit
  await page.locator('#tbAdd').click();
  await expect(page.locator('#addKinds [data-ak="habit"]')).toHaveClass(/on/);
  await page.evaluate(() => closeSheets());
  await page.waitForTimeout(300);
  await page.locator('#tbHome').click();
  expect(await page.evaluate(() => [rhOn, ibOn])).toEqual([false, false]);
  // inside a space: its own bar, no tabs
  await page.evaluate(() => openSpace(S.spaces[0].id));
  await expect(page.locator('#tabBar')).toBeHidden();
  await expect(page.locator('#addBtn')).toBeVisible();
  // everything off: no tabs, the Add task button is back
  await page.evaluate(() => { S.cfg.habits = false; S.cfg.inbox = false; save(); applySettings(); goHome(); });
  await expect(page.locator('#tabBar')).toBeHidden();
  await expect(page.locator('#addBtn')).toBeVisible();
  await expect(page.locator('.app .also')).toHaveCount(0);
  noErrors(errors);
});

test('computers keep the sidebar: no tab bar', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 860 });
  const errors = await openApp(page);
  await page.evaluate(() => { S.cfg.habits = true; save(); applySettings(); goHome(); });
  await expect(page.locator('#tabBar')).toBeHidden();
  noErrors(errors);
});

test('phone Home: Also today as Switch or Tiles (One card is the default since 0.340); the KPI shows as a ring row', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => {
    S.cfg.habits = true; S.cfg.wHabits = true; S.cfg.hwStyle = 'one'; S.cfg.mx = true; S.cfg.homeAlso = 'switch';
    S.habits = [{ id: 'h1', name: 'Drink water', e: '', space: null, days: [0, 1, 2, 3, 4, 5, 6], done: {}, created: Date.now() }];
    S.kpis = [{ id: 1, space: S.spaces[0].id, name: 'Outreach messages', target: 50, unit: '', period: 'week', better: 'up', src: 'both', kind: 'sum', created: Date.now(), log: [{ id: 9, at: Date.now(), v: 12 }] }];
    save(); applySettings(); goHome();
  });
  // Switch: pills, one part at a time
  await expect(page.locator('.app .hl-pills [data-hltab]')).toHaveText(['Habits', 'KPIs']);
  await expect(page.locator('.app .hl-sw .hw-one')).toContainText('Drink water');
  await page.locator('.app [data-hltab="mx"]').click();
  await expect(page.locator('.app .hl-sw .mxw-rr')).toContainText('Outreach messages');
  await expect(page.locator('.app .hl-sw .mxw-rg b')).toHaveText('12');
  // the round + opens the KPI ready to log
  await page.locator('.app .hl-sw .mxw-plus').click();
  await expect(page.locator('#mxPg')).toHaveClass(/on/);
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape');
  // Tiles: habits card, KPI below; Done ticks the habit
  await page.evaluate(() => setCfg('homeAlso', 'tiles'));
  await expect(page.locator('.app .hl-tiles .hw-one')).toHaveCount(1);
  await expect(page.locator('.app .hl-tiles .mxw-rr')).toHaveCount(1);
  await page.locator('.app .hl-tiles .hw-done').click();
  expect(await page.evaluate(() => !!S.habits[0].done[today()])).toBe(true);
  noErrors(errors);
});

test('phone Home: Lists view groups every list under its space, one tap opens it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => { setCfg('homeShow', 'lists'); goHome(); });
  const n = await page.evaluate(() => S.lists.filter(l => orderedSpaces().some(s => s.id === l.space)).length);
  await expect(page.locator('.app .hl2-r')).toHaveCount(n);
  const [sp, l] = (await page.locator('.app .hl2-r').last().getAttribute('data-hlopen')).split('|');
  await page.locator('.app .hl2-r').last().click();
  expect(await page.evaluate(() => [String(S.space), String(S.list)])).toEqual([sp, l]);
  noErrors(errors);
});

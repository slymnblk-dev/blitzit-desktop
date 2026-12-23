// 0.347: the decluttered phone screens (approved "now vs after" mockups) and graphite dark mode.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

const phone = async page => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => {
    Object.assign(S.cfg, { habits: true, wHabits: true, inbox: true, mx: true, theme: 'dark' });
    S.habits = [{ id: 'h1', name: 'Drink water', e: '', space: null, days: [0, 1, 2, 3, 4, 5, 6], done: {}, created: Date.now() }];
    save(); applySettings(); goHome();
  });
  return errors;
};

test('phone Home: weekday, Up next, habit ring, plain spaces, two top buttons; dark is graphite', async ({ page }) => {
  const errors = await phone(page);
  await expect(page.locator('#homeView h1')).toHaveText(await page.evaluate(() => new Date().toLocaleDateString(undefined, { weekday: 'long' })));
  for (const s of ['#ttPhone', '#modesBtn', '.top .srch-btn', '#homeView .td-gl', '#homeView .home-date', '#homeView .demo-chip', '#homeView .sp-ico >> nth=0', '#spNew', '#homeView .sec-h >> nth=0']) await expect(page.locator(s)).toBeHidden();
  await expect(page.locator('#homeView .sp-n').first()).toBeVisible();
  await expect(page.locator('#homeView .td-sun')).toBeVisible();
  await page.evaluate(() => openSpace(S.spaces[0].id));
  await expect(page.locator('.top .srch-btn')).toBeHidden();
  await page.evaluate(() => { goHome(); openSettings(); });
  await page.locator('[data-qk="search"]').click();
  await expect(page.locator('#srch')).toHaveClass(/on/);
  await page.keyboard.press('Escape');
  await page.locator('#homeView .hw-ck').click();
  expect(await page.evaluate(() => !!S.habits[0].done[today()])).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim())).toBe('#0E0F12');
  noErrors(errors);
});

test('phone: tap + adds a task with three chips; hold + opens the other kinds', async ({ page }) => {
  const errors = await phone(page);
  await page.locator('#tbAdd').click();
  await expect(page.locator('#addSheet')).toHaveClass(/on/);
  await expect(page.locator('#adChips button')).toHaveCount(3);
  await expect(page.locator('#adCard')).toBeHidden();
  await expect(page.locator('#akHold')).toBeVisible();
  await page.locator('[data-chip="est"]').click();
  await page.locator('#optEst .opt[data-v="60"]').click();
  await expect(page.locator('[data-chip="est"]')).toHaveText('1h');
  await expect(page.locator('#adCard')).toBeHidden();
  await page.locator('#newTitle').fill('Chip task');
  await page.locator('#saveBtn').click();
  expect(await page.evaluate(() => S.tasks.find(t => t.title === 'Chip task').est)).toBe(60);
  await page.waitForTimeout(800);
  const b = await page.locator('#tbAdd').boundingBox();
  await page.mouse.move(b.x + 20, b.y + 20); await page.mouse.down(); await page.waitForTimeout(650); await page.mouse.up();
  await expect(page.locator('#nwMenu')).toHaveClass(/on/);
  await expect(page.locator('#addSheet')).not.toHaveClass(/on/);
  noErrors(errors);
});

test('phone task details: three chips, Focus and Done, no Save; ··· shows Repeat', async ({ page }) => {
  const errors = await phone(page);
  await page.evaluate(() => openDetail(S.tasks.find(t => t.stage !== 'done' && !t.inbox && t.repeat === 'none').id));
  await expect(page.locator('#dPills .pill')).toHaveCount(3);
  await expect(page.locator('#dClose')).toBeHidden();
  await expect(page.locator('#dComplete')).toHaveText('Done');
  await page.locator('#dMore').click();
  await page.locator('#dMoreOpts').click();
  await page.locator('#dPills [data-p="repeat"]').click();
  await page.locator('#dPicker [data-v="daily"]').click();
  expect(await page.evaluate(() => cur.repeat)).toBe('daily');
  noErrors(errors);
});

test('phone mode pages and Focus are bare; Settings holds what left the top bar', async ({ page }) => {
  const errors = await phone(page);
  await page.evaluate(() => openRhythm());
  for (const s of ['#rhythmPg .hp-tots', '#rhythmPg .hg-foot', '#rhythmPg .hp-new', '#rhythmPg .mh-sum']) await expect(page.locator(s)).toBeHidden();
  await page.evaluate(() => { closeRhythm(); openInbox(); });
  await expect(page.locator('.ib3-cap')).toBeHidden();
  await page.locator('#tbAdd').click();
  await expect(page.locator('#ibNew')).toBeFocused();
  await page.evaluate(() => { closeInbox(); openSettings(); });
  await page.locator('[data-qk="theme"]').click();
  expect(await page.evaluate(() => S.cfg.theme)).toBe('light');
  await expect(page.locator('[data-qk="demo"]')).toBeVisible();
  await page.evaluate(() => { closeSettings(); openSpace(S.spaces[0].id); S.stage = 'today'; render(); document.getElementById('goBtn').click(); });
  await expect(page.locator('#fPause')).toBeVisible();
  for (const s of ['#fMode', '#fList', '#fNext', '#fSkip']) await expect(page.locator(s)).toBeHidden();
  noErrors(errors);
});

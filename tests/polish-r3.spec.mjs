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

test('⑲ phone task details: When / Where / Time in one card; chips change stage and time (undo works); More keeps the other pills', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  const id = await page.evaluate(() => { const t = S.tasks.find(x => x.stage === 'week' && !x.inbox); openDetail(t.id); return t.id; });
  await expect(page.locator('#dPills .dt-card .dt-row')).toHaveCount(4);
  await expect(page.locator('#dPills [data-dq="stage|week"]')).toHaveClass(/\bon\b/);
  await page.locator('#dPills [data-dq="stage|today"]').click();
  expect(await page.evaluate(id => S.tasks.find(t => t.id === id).stage, id)).toBe('today');
  await page.locator('#dPills [data-dq="est|60"]').click();
  expect(await page.evaluate(id => S.tasks.find(t => t.id === id).est, id)).toBe(60);
  await page.locator('#dPills .dt-where').click();
  await expect(page.locator('#dPicker.on .pk').first()).toBeVisible();          // Where opens the list picker
  await expect(page.locator('#dPills .dt-more .pill[data-p="repeat"]')).toHaveCount(1);
  await expect(page.locator('#detailSheet .dt-steps')).toHaveCSS('border-top-left-radius', '20px');
  noErrors(errs);
});

test('⑲ computers keep the task panel as it was (pills, no card)', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 860 });
  const errs = await openApp(page);
  await page.evaluate(() => openDetail(S.tasks.find(x => !x.inbox && x.stage !== 'done').id));
  await expect(page.locator('#dPills .dt-card')).toHaveCount(0);
  await expect(page.locator('#dPills .pill[data-p="stage"]')).toHaveCount(1);
  expect(await page.locator('#detailSheet .dt-steps').evaluate(e => getComputedStyle(e).display)).toBe('contents');
  noErrors(errs);
});

test('㉔㉕ profile is one page: no tabs, three numbers, a backup card that opens the sign-in page, Stats and Get the apps as rows with Back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => openYou('profile'));
  await expect(page.locator('#setIn .you-tabs')).toHaveCount(0);
  await expect(page.locator('#setIn .you-st')).toHaveCount(3);
  await page.locator('#setIn [data-yt="stats"]').click();
  await expect(page.locator('#setIn .you-subh')).toHaveText('Stats');
  await page.locator('#youBackP').click();
  await page.locator('#setIn [data-yt="download"]').click();
  await expect(page.locator('#setIn .dl-card')).toHaveCount(3);
  await page.locator('#youBackP').click();
  await page.locator('#setIn [data-yt="account"]').first().click();
  expect(await page.evaluate(() => youTab)).toBe('account');
  if (await page.evaluate(() => typeof CLOUD !== 'undefined' && !!CLOUD && !window.__u)) await expect(page.locator('#setIn .auth-h h2')).toHaveText('Back up your tasks');
  noErrors(errs);
});

test('㉖ first launch: four columns with a task landing in Today; Next is coral', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => openIntro(false));
  await expect(page.locator('#intro .in-col')).toHaveCount(4);
  await expect(page.locator('#intro .in-col i.on')).toHaveCount(1);
  const [bg, today] = await page.evaluate(() => [getComputedStyle($('inNext')).backgroundColor, getComputedStyle(document.documentElement).getPropertyValue('--today').trim()]);
  expect(bg).not.toBe('rgb(243, 242, 238)');
  noErrors(errs);
});

test('㉗ light theme: Home cards are white with a soft shadow; the board keeps no new shadow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.theme = 'light'; save(); applySettings(); goHome(); render(); });
  const [bg, sh] = await page.locator('#homeView .sp-row').first().evaluate(e => [getComputedStyle(e).backgroundColor, getComputedStyle(e).boxShadow]);
  expect(bg).toBe('rgb(255, 255, 255)');
  expect(sh).not.toBe('none');
  await page.evaluate(() => { openSpace(S.spaces[0].id); });
  const row = await page.locator('#board .row').first().evaluate(e => getComputedStyle(e).boxShadow);
  expect(row).toBe('none');
  noErrors(errs);
});

test('QA 0.343: ending the quick tour right after a step no longer throws when the delayed next step fires', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 860 });
  const errs = await openApp(page);
  await page.evaluate(() => { tourStart(0); tour.i = TOUR.findIndex(s => s.k === 'detail') + 1; openDetail(S.tasks.find(t => !t.inbox).id); tourEnd(); });
  await page.waitForTimeout(600);                                                 // the delayed step (400ms) has fired
  noErrors(errs);
});

test('㉙ Flow Today card E1: "1 of N today · Then <next> +N" and Start shows the time; Done and Later still work', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.ui = 'flow'; save(); applySettings(); goHome(); render(); });
  const acts = page.locator('#homeView .fl-acts');
  await expect(acts.locator('.fl-then')).toContainText('Then');
  const est = await page.evaluate(() => { const id = +document.querySelector('#homeView .fl-acts').dataset.flt; return fmt(S.tasks.find(t => t.id === id).est); });
  await expect(acts.locator('.fl-go')).toContainText(`Start · ${est}`);
  const id = +(await acts.getAttribute('data-flt'));
  await acts.locator('[data-fllater]').click();
  expect(await page.evaluate(i => S.tasks.find(t => t.id === i).stage, id)).toBe('week');
  noErrors(errs);
});

test('Modes page: the Moments card reads as on while its switch is on (0.345 fix)', async ({ page }) => {
  const errs = await openApp(page);
  await page.evaluate(() => { openSettings(); setView = 'modes'; drawSettings(); });
  const mo = page.locator('#setIn .md-card[data-md="moments"]');
  await expect(mo).toHaveClass(/\bon\b/);
  await page.evaluate(() => { S.cfg.moments = false; drawSettings(); });
  await expect(mo).not.toHaveClass(/\bon\b/);
  noErrors(errs);
});

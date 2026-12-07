// UI polish round 2 (0.339): Add a task card, Settings icons, Wins dots, Close the day picks, Journal order, Vision tidy, Weekly review.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

test('⑩ phone add sheet: Task · Note · List · ··· and Where / When / Estimate in one card', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.habits = true; S.cfg.goals = true; save(); applySettings(); goHome(); render(); document.getElementById('addBtn').click(); });
  await expect(page.locator('#addKinds [data-ak]:visible')).toHaveCount(3);
  await page.locator('[data-akmore]').click();
  await expect(page.locator('#addKinds [data-ak]:visible')).toHaveCount(6);
  await page.locator('[data-ak="goal"]').click();
  await expect(page.locator('#addKinds [data-ak]:visible')).toHaveCount(4);      // the chosen extra stays in view
  await page.locator('[data-ak="task"]').click();
  const rows = await page.locator('#adCard .ad-row').evaluateAll(r => r.map(x => getComputedStyle(x).display));
  expect(rows).toEqual(['flex', 'flex']);
  noErrors(errs);
});

test('⑬ settings: an icon tile on every row (phone and computer)', async ({ page }) => {
  for (const w of [390, 1300]) {
    await page.setViewportSize({ width: w, height: 860 });
    const errs = await openApp(page);
    await page.evaluate(() => openSettings());
    expect(await page.locator('#setIn .cat .cat-ic').count()).toBe(await page.locator('#setIn .cat').count());
    noErrors(errs);
  }
});

test('⑪ wins: one number with its words and the week as seven dots, today ringed', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.wins = true; S.wins = [{ id: 1, t: 'Ran 5k', at: Date.now(), kind: 'mine' }]; save(); applySettings(); openWins(); });
  await expect(page.locator('#winsPg .wn-dot')).toHaveCount(7);
  await expect(page.locator('#winsPg .wn-dot.now')).toHaveCount(1);
  await expect(page.locator('#winsPg .wn-dot.now i')).not.toHaveText('');
  await expect(page.locator('#winsPg .wn-nl')).toContainText('this week');
  noErrors(errs);
});

test('⑫ close the day: numbers first, habit tick rows, up to 3 numbered picks that open tomorrow in that order', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.habits = true; S.habits = [{ id: 'h1', name: 'Read', e: '', space: null, days: [0, 1, 2, 3, 4, 5, 6], done: {}, created: Date.now() }]; save(); applySettings(); openCloseDay(); });
  await expect(page.locator('#cdPg .cd-st').first()).toContainText('task');
  await expect(page.locator('#cdPg .cd-hb')).toHaveCount(1);
  const picks = page.locator('#cdPg [data-cdp]');
  const ids = await picks.evaluateAll(b => b.slice(0, 4).map(x => +x.dataset.cdp));
  for (const i of [2, 0, 1]) await picks.nth(i).click();
  await expect(page.locator('#cdPg .cd-pick.on .cd-num')).toHaveText(['2', '3', '1']); // rows stay in place; the number is the order you tapped
  await picks.nth(3).click();                                                       // a 4th is not taken
  await expect(page.locator('#cdPg .cd-pick.on')).toHaveCount(3);
  await page.locator('#cdGo').click();
  expect(await page.evaluate(() => S.tasks.slice(0, 3).map(t => t.id))).toEqual([ids[2], ids[0], ids[1]]);
  noErrors(errs);
});

test('⑭⑯ computer: Journal puts today first and the month on the right; the weekly review shows the week in numbers with Keep · Backlog · Let go', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.journal = true; save(); applySettings(); openJournal(); });
  const [d, c] = await Promise.all([page.locator('#journalPg .jr-r').boundingBox(), page.locator('#journalPg .jr-l').boundingBox()]);
  expect(d.x).toBeLessThan(c.x);
  await page.evaluate(() => { closeJournal(); S.tasks.filter(t => t.stage === 'today').slice(0, 2).forEach(t => { t.stage = 'done'; t.doneAt = Date.now(); }); save(); openReview(); });
  await expect(page.locator('#reviewPg .rv-st').first()).toContainText('2');
  const [fin, wk] = await Promise.all([page.locator('#reviewPg .rv-fin-s').boundingBox(), page.locator('#reviewPg .rv-wk-s').boundingBox()]);
  expect(Math.abs(fin.y - wk.y)).toBeLessThan(4);                                   // side by side
  const id = await page.locator('#reviewPg [data-rva]').first().getAttribute('data-rva');
  await page.locator(`#reviewPg [data-rva="${id}"]`).click();                        // Let go = archive
  await expect.poll(() => page.evaluate(i => !!(S.tasks.find(t => t.id === +i) || {}).archived, id)).toBe(true);
  noErrors(errs);
});

test('QA: on a phone a long "Not placed" list shows 8, then "+N more"', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.plan = true; const l = S.lists[0].id; for (let i = 0; i < 14; i++) S.tasks.push(newTask('Extra ' + i, 'today', l)); save(); applySettings(); openPlan(); });
  const n = await page.evaluate(() => pnToPlace().length);
  await expect(page.locator('#pnIn .pn-tray .pn-chip')).toHaveCount(8);
  await page.locator('#pnIn [data-pntrall]').click();
  await expect(page.locator('#pnIn .pn-tray .pn-chip')).toHaveCount(n);
  noErrors(errs);
});

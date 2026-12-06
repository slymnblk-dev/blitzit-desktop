// UI polish phases 1–2 (0.337): one header for every mode, the Inbox capture bar, Plan on phones.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

for (const [name, w, h] of [['computer', 1300, 860], ['phone', 390, 844]]) {
  test(`① one mode header (${name}): title left, period switch and one coral main button`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const errs = await openApp(page);
    await page.evaluate(() => { S.cfg.wins = true; save(); applySettings(); openWins(); });
    const hd = page.locator('#winsPg .mh');
    await expect(hd.locator('.mh-h')).toHaveText('Wins');
    await expect(hd.locator('.mh-per .mh-pl')).toHaveText(/week/i);
    await expect(hd.locator('.mh-per [data-wnw="1"]')).toBeDisabled();       // can't go past this week
    await hd.locator('.mh-per [data-wnw="-1"]').click();
    await expect(page.locator('#winsPg .mh .mh-per [data-wnw="1"]')).toBeEnabled();
    await expect(page.locator('#winsPg .mh .mh-go')).toHaveCount(0);           // no wins yet: no Week reel button
    await page.evaluate(() => { S.cfg.journal = true; save(); applySettings(); openJournal(); });
    await expect(page.locator('#journalPg .mh .mh-go')).toHaveText('Write today');
    const [bg, dir] = await page.evaluate(() => { const b = document.querySelector('#journalPg .mh .mh-go'), m = document.querySelector('#journalPg .mh');
      return [getComputedStyle(b).backgroundColor, getComputedStyle(m).flexDirection]; });
    expect(bg).toBe(await page.evaluate(() => { const d = document.createElement('i'); d.style.color = 'var(--today)'; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; }));
    expect(dir).toBe(w > 1099 ? 'row' : 'column');                            // phones: buttons under the title
    noErrors(errs);
  });
}

test('② Inbox: one capture bar switches Task / Note, keeps what you typed, friendly empty cards', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.inbox = true; S.tasks = S.tasks.filter(t => !t.inbox); save(); openInbox(); });
  await expect(page.locator('#inboxPg .ib3-cap')).toHaveCount(1);
  await expect(page.locator('#inboxPg .ib3-empty')).toHaveCount(2);           // both cards empty, each says what goes there
  await page.fill('#ibNew', 'Buy stamps');
  await page.locator('#inboxPg .ib3-k [data-ibk="note"]').click();
  await expect(page.locator('#ibNewN')).toHaveValue('Buy stamps');            // nothing lost when switching
  await page.locator('#inboxPg .ib3-k [data-ibk="task"]').click();
  await page.press('#ibNew', 'Enter');
  await expect(page.locator('#inboxPg .ib-list .row')).toHaveCount(1);
  await expect(page.locator('#inboxPg .ib3-empty')).toHaveCount(1);           // only Notes is still empty
  await page.locator('#inboxPg .ib3-empty [data-ibk="note"]').click();         // "Add a note" opens the bar on Note
  await expect(page.locator('#ibNewN')).toBeFocused();
  noErrors(errs);
});

test('② Plan on a phone: "Not placed" is a card on top; empty early hours fold into one line', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-07T15:10:00'));
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.plan = true; S.cfg.planFrom = 480; S.cfg.planTo = 1320; S.cfg.tabs = ['plan']; save(); applySettings(); goHome(); });
  await page.locator('#tabBar [data-tab="plan"]').click();
  const pos = await page.evaluate(() => { const t = document.querySelector('#pnIn .pn-tray'), c = document.querySelector('#pnIn .pn-card'); return t && c ? t.getBoundingClientRect().top < c.getBoundingClientRect().top : null; });
  expect(pos).toBe(true);
  const fold = page.locator('#pnIn .pn-fold');
  await expect(fold).toContainText('nothing planned');
  const a = await page.locator('#pnTl').getAttribute('data-a');
  expect(+a).toBe(14 * 60);                                                   // starts an hour before now
  await fold.click();
  await expect(fold).toHaveCount(0);
  expect(+(await page.locator('#pnTl').getAttribute('data-a'))).toBe(480);    // all hours back
  noErrors(errs);
});

test('③ Search on a phone is its own page: Cancel, a "Search in" list that narrows the search', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.goals = true; S.cfg.habits = true; save(); applySettings(); goHome(); render(); openSearch(); });
  const box = await page.locator('#srch').boundingBox();
  expect([Math.round(box.x), Math.round(box.width)]).toEqual([0, 390]);      // full width page
  await expect(page.locator('#srch .sr-cancel')).toBeVisible();
  await expect(page.locator('#srch [data-srin]')).toHaveCount(4);            // Tasks, Notes, Goals, Habits
  await page.locator('#srch [data-srin="task"]').click();
  await expect(page.locator('#srchIn')).toHaveAttribute('placeholder', 'Search tasks');
  await page.locator('#srch .sr-cancel').click();
  await expect(page.locator('#srch')).not.toHaveClass(/\bon\b/);
  noErrors(errs);
});

test('③ Search on a computer stays a panel, with the same "Search in" list', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 860 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.goals = true; save(); applySettings(); goHome(); render(); openSearch(); });
  expect((await page.locator('#srch').boundingBox()).width).toBeLessThan(500);
  await expect(page.locator('#srch .sr-cancel')).toBeHidden();
  await expect(page.locator('#srch [data-srin]')).toHaveCount(3);
  noErrors(errs);
});

test('③ Add a task on a phone: one Where pill shows Space › List and opens the pickers; #space updates it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  const sp = await page.evaluate(() => { goHome(); render(); document.getElementById('addBtn').click(); return S.spaces[1]; });
  await expect(page.locator('#adWhere')).toBeVisible();
  await expect(page.locator('#optSpace')).toBeHidden();
  await page.fill('#newTitle', `Call the bank #${sp.name.toLowerCase()}`);
  await expect(page.locator('#adWVal')).toContainText(sp.name);
  await page.locator('#adWhere').click();
  await expect(page.locator('#adWhere')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#optSpace .opt.on')).toContainText(sp.name);
  noErrors(errs);
});

test('⑤ Routines: on a rest day the card says what is next and can start it anyway; routines show step chips; one New routine button', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-06T15:00:00'));            // a Sunday
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.routines = true; save(); applySettings(); S.routines = [rtFromTpl(RT_TPL[0])]; S.routines[0].days = [1, 2, 3, 4, 5]; save(); openRoutines(); });
  await expect(page.locator('#routinesPg .mh-sum')).toContainText('a rest day');
  await expect(page.locator('#routinesPg .rt-calm2')).toContainText('Next:');
  await expect(page.locator('#routinesPg .rt-calm2')).toContainText('tomorrow');
  await expect(page.locator('#routinesPg .rt-card .rt-sc span').first()).toBeVisible();
  await expect(page.locator('#routinesPg [data-rtnew]')).toHaveCount(1);
  await page.locator('#routinesPg .rt-anyway').click();
  await expect(page.locator('#rtPlay')).toHaveClass(/\bon\b|open/);
  noErrors(errs);
});

test('④ Goals show a progress ring and a "Set another goal" card; two columns on a computer', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 860 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.goals = true; const sp = S.spaces[0].id;
    S.goals = [1, 2].map(i => ({ id: 'g' + i, name: 'Goal ' + i, e: '', space: sp, why: '', due: '', created: Date.now(), star: false, ms: [{ id: 'a' + i, t: 'A', done: true }, { id: 'b' + i, t: 'B', done: false }] }));
    save(); applySettings(); openGoals(); });
  await expect(page.locator('#goalsPg .ga-ring')).toHaveCount(2);
  await expect(page.locator('#goalsPg .ga-ring').first()).toHaveAttribute('aria-label', '1 of 2 milestones');
  const [a, b] = await page.locator('#goalsPg .ga-cw').evaluateAll(x => x.map(e => e.getBoundingClientRect().top));
  expect(Math.abs(a - b)).toBeLessThan(2);                                   // side by side
  await page.locator('#goalsPg .ga-more').click();
  await expect(page.locator('#gsPg')).toHaveClass(/\bon\b/);                     // the new goal setup opens
  noErrors(errs);
});

test('④ Habits week view: Today, This week and Best streak totals above the grid', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.habits = true; const k = dkey(new Date());
    S.habits = [{ id: 'h1', name: 'Water', e: '', space: null, days: [0, 1, 2, 3, 4, 5, 6], done: { [k]: 1 }, created: Date.now() - 864e6 }];
    save(); applySettings(); openRhythm(); });
  await expect(page.locator('#rhythmPg .hp-tot')).toHaveCount(3);
  await expect(page.locator('#rhythmPg .hp-tot').first()).toContainText('1 of 1');
  noErrors(errs);
});

test('④ Metrics list: each KPI is a card with a big number and its own Log button', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 860 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.mx = true; const sp = S.spaces[0].id, now = Date.now();
    S.kpis = [{ id: 1, space: sp, name: 'Sales calls', target: 20, unit: '', period: 'week', better: 'up', src: 'both', kind: 'sum', created: now, log: [{ id: 2, at: now, v: 6 }] }];
    save(); applySettings(); openMetrics(); });
  const card = page.locator('#mtIn .mt2-body>.mt2-r.kpi');
  await expect(card).toHaveCSS('border-top-left-radius', '22px');
  expect(parseFloat(await card.locator('.mt2-v b').evaluate(e => getComputedStyle(e).fontSize))).toBeGreaterThan(36);
  await expect(card.locator('.mt2-log')).toBeVisible();
  noErrors(errs);
});

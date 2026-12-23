// UI polish phases 1–2 (0.337): one header for every mode, the Inbox capture bar, Plan on phones.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

for (const [name, w, h] of [['computer', 1300, 860], ['phone', 390, 844]]) {
  test(`① one mode header (${name}): title left, one coral main button`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const errs = await openApp(page);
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
  await expect(page.locator('#inboxPg .ib2-half:visible')).toHaveCount(0);    // 0.350: nothing waiting, no empty boxes
  await page.locator('#tbAdd').click();                                        // 0.347: the + opens the capture field
  await page.fill('#ibNew', 'Buy stamps');
  await page.locator('#inboxPg .ib3-k [data-ibk="note"]').click();
  await expect(page.locator('#ibNewN')).toHaveValue('Buy stamps');            // nothing lost when switching
  await page.locator('#inboxPg .ib3-k [data-ibk="task"]').click();
  await page.press('#ibNew', 'Enter');
  await expect(page.locator('#inboxPg .ib-list .row')).toHaveCount(1);
  await expect(page.locator('#inboxPg .ib2-half:visible')).toHaveCount(1);     // only the half with something in it
  noErrors(errs);
});


test('③ Search on a phone is its own page: Cancel, a "Search in" list that narrows the search', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  await page.evaluate(() => { S.cfg.habits = true; save(); applySettings(); goHome(); render(); openSearch(); });
  const box = await page.locator('#srch').boundingBox();
  expect([Math.round(box.x), Math.round(box.width)]).toEqual([0, 390]);      // full width page
  await expect(page.locator('#srch .sr-cancel')).toBeVisible();
  await expect(page.locator('#srch [data-srin]')).toHaveCount(3);            // Tasks, Notes, Habits
  await expect(page.locator('#srch [data-srin="task"]')).toBeHidden();       // 0.350: only the field until you type
  await page.locator('#srch .sr-cancel').click();
  await expect(page.locator('#srch')).not.toHaveClass(/\bon\b/);
  noErrors(errs);
});

test('③ Search on a computer stays a panel, with the same "Search in" list', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 860 });
  const errs = await openApp(page);
  await page.evaluate(() => { save(); applySettings(); goHome(); render(); openSearch(); });
  expect((await page.locator('#srch').boundingBox()).width).toBeLessThanOrEqual(560);
  await expect(page.locator('#srch .sr-cancel')).toBeHidden();
  await expect(page.locator('#srch [data-srin]')).toHaveCount(2);
  noErrors(errs);
});

test('③ Add a task on a phone: one Where pill shows Space › List and opens the pickers; #space updates it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errs = await openApp(page);
  const sp = await page.evaluate(() => { goHome(); render(); document.getElementById('addBtn').click(); return S.spaces[1]; });
  await expect(page.locator('#adChips [data-chip]')).toHaveCount(3);          // 0.347: when · where · time
  await expect(page.locator('#optSpace')).toBeHidden();
  await page.fill('#newTitle', `Call the bank #${sp.name.toLowerCase()}`);
  await expect(page.locator('#adChips [data-chip="where"]')).toContainText(sp.name);
  await page.locator('#adChips [data-chip="where"]').click();
  await expect(page.locator('#adChips [data-chip="where"]')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#optSpace .opt.on')).toContainText(sp.name);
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

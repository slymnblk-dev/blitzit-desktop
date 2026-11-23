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

// ---------- 0.336 round 2 ----------
test('⑤ Plan, Wins, Routines, Journal and Funnel: no date line above the title; the date sits in the line under it', async ({ page }) => {
  const errs = await openApp(page); await page.evaluate(() => { Object.assign(S.cfg, { ui: 'flow', plan: true, wins: true, routines: true, journal: true, funnel: true }); save(); applySettings(); render() });
  for (const [f, pg, head] of [['openPlan', '#planPg', '.pn-head'], ['openWins', '#winsPg', '.wn-head'], ['openRoutines', '#routinesPg', '.rt-head'], ['openJournal', '#journalPg', '.jr-head'], ['openFunnel', '#funnelPg', '.fn-head']]) {
    await page.evaluate(f => window[f](), f); await expect(page.locator(pg)).toHaveClass(/on/);
    await expect(page.locator(`${pg} ${head} .pg-eye`)).toHaveCount(0);
    await expect(page.locator(`${pg} ${head} .pg-sum`)).not.toBeEmpty();
  }
  noErrors(errs);
});

test('⑥ Vision on a computer: title first, board picker under it still opens, Add card is calm', async ({ page }) => {
  const errs = await openApp(page); await page.evaluate(() => { S.cfg.vision = true; save(); applySettings(); render(); openVision() });
  const t = await page.locator('#vbIn .vb-head2 h1').boundingBox(), y = await page.locator('#vbYearBtn').boundingBox();
  expect(y.y).toBeGreaterThan(t.y);                                     // picker under the title
  await expect(page.locator('#vbIn .vb-c').first()).toBeVisible();      // cards still drawn
  await page.locator('#vbYearBtn').click(); await expect(page.locator('.vb-ym')).toBeVisible();
  const [bg, tx] = await page.evaluate(() => [getComputedStyle(document.querySelector('#vbIn .vb-add')).backgroundColor, getComputedStyle(document.body).color]);
  expect(bg).toBe(tx);
  noErrors(errs);
});

test('⑦⑧ use the width: Wins jar full width when empty, 3 routine cards in a row, funnel shapes 2×2, Inbox halves equal', async ({ page }) => {
  const errs = await openApp(page); await page.evaluate(() => { Object.assign(S.cfg, { wins: true, routines: true, funnel: true, inbox: true }); save(); applySettings(); render() });
  const w = sel => page.locator(sel).first().evaluate(e => Math.round(e.getBoundingClientRect().width));
  await page.evaluate(() => openWins()); expect(await w('#winsPg .wn-l')).toBe(await w('#winsPg .wn-grid'));
  await page.evaluate(() => openRoutines());
  const ys = await page.locator('#routinesPg .rt-tpl').evaluateAll(es => es.map(e => Math.round(e.getBoundingClientRect().y)));
  expect(new Set(ys).size).toBe(1);
  await page.evaluate(() => openFunnel());
  const fy = await page.locator('#funnelPg .fn-tpl').evaluateAll(es => es.map(e => Math.round(e.getBoundingClientRect().y)));
  expect(new Set(fy).size).toBe(2);
  expect(await w('#funnelPg .ib-in')).toBe(980);
  await page.evaluate(() => openInbox());
  const hw = await page.locator('#inboxPg .ib2-half').evaluateAll(es => es.map(e => Math.round(e.getBoundingClientRect().width)));
  expect(Math.abs(hw[0] - hw[1])).toBeLessThan(2);
  noErrors(errs);
});

test('⑨ Settings opens as a centred window with two columns; sub-pages and Back still work; Escape closes', async ({ page }) => {
  const errs = await openApp(page); await page.evaluate(() => openSettings());
  await expect(page.locator('#settings')).toHaveClass(/on/);
  await page.waitForTimeout(400);
  const b = await page.locator('#settings').boundingBox();
  expect(Math.abs(b.x + b.width / 2 - 720)).toBeLessThan(4);
  const xs = await page.locator('#setIn .cats').first().locator('.cat').evaluateAll(es => es.map(e => Math.round(e.getBoundingClientRect().x)));
  expect(new Set(xs).size).toBe(2);
  await page.locator('#setIn .cat').first().click(); await expect(page.locator('#setIn .sub-h')).toBeVisible();
  await page.locator('#subBack').click(); await expect(page.locator('#setIn .cats').first()).toBeVisible();
  await page.keyboard.press('Escape'); await expect(page.locator('#settings')).not.toHaveClass(/on/);
  noErrors(errs);
});

test('⑩⑪ task details notes fill the panel and still save; Focus title and timer are centred', async ({ page }) => {
  const errs = await openApp(page); await page.evaluate(() => { openSpace(S.spaces[0].id); openDetail(S.tasks.find(t => t.stage === 'today').id) });
  const n = await page.locator('#dNotes').boundingBox(); expect(n.height).toBeGreaterThan(250);
  await page.locator('#dNotes').fill('Call first'); await page.keyboard.press('Escape');
  await expect.poll(() => page.evaluate(() => S.tasks.find(t => t.stage === 'today').notes)).toBe('Call first');
  await page.evaluate(() => { try { closeSheets() } catch (e) {} ; S.cfg.focusStyle = 'classic'; startBlitz(S.tasks.filter(t => t.stage === 'today')) });
  await expect(page.locator('#focus')).toHaveClass(/on/);
  const c = await page.evaluate(() => ['fTitle', 'fTime'].map(id => getComputedStyle(document.getElementById(id)).textAlign));
  expect(c).toEqual(['center', 'center']);
  noErrors(errs);
});

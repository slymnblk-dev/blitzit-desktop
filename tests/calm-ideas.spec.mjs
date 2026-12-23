// 0.356: six approved "now vs after" changes — calm New goal, plain Lists, note without pin, app font in Morning look,
// two-line titles on phones, "Evening line" button on the Funnel.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

const setup = async (page, width = 390, height = 844) => {
  await page.setViewportSize({ width, height });
  const errors = await openApp(page);
  await page.evaluate(() => { Object.assign(S.cfg, { mx: true, funnel: true, vision: true, journal: true, inbox: true, motion: false }); save(); applySettings(); render(); });
  return errors;
};
const newGoal = page => page.evaluate(() => { mxOpenPop(S.spaces[0].id); mxNew('okr'); });

test('New goal: a name and Add is enough; key results and end date are one tap away', async ({ page }) => {
  const errors = await setup(page);
  await newGoal(page);
  await expect(page.locator('#mxIn [data-mxf="name"]')).toHaveAttribute('placeholder', 'What do you want to achieve?');
  await expect(page.locator('#mxIn [data-mxf="end"]')).toBeHidden();
  await expect(page.locator('#mxIn .cm-line')).toContainText('Add key results · ends');
  await page.locator('#mxIn [data-mxf="name"]').fill('Win 3 pilots');
  await page.locator('#mxIn [data-mxsave]').click();
  expect(await page.evaluate(() => S.okrs.at(-1).krs.map(k => [k.name, k.target]))).toEqual([['Progress', 100]]);
  await newGoal(page);
  await page.locator('#mxIn .cm-line').click();
  await expect(page.locator('#mxIn [data-mxf="end"]')).toBeVisible();
  await page.locator('#mxIn [data-mxf="name"]').fill('Sell more');
  await page.locator('#mxIn [data-mxkr="0:name"]').fill('Book demos');
  await page.locator('#mxIn [data-mxsave]').click();
  await expect(page.locator('#mxIn [role=alert]')).toContainText('Set a target');   // a typed result is never replaced
  noErrors(errors);
});

test('Lists settings: plain rows, counts alone, rename and new list still work', async ({ page }) => {
  const errors = await setup(page);
  await page.evaluate(() => { openSettings(); setView = 'lists'; drawSettings(); });
  const row = page.locator('#setIn .pick.le-row').first();
  await expect(row.locator('.n')).toHaveText(/^\d+$/);
  await expect(page.locator('#setIn .sp-mini').first()).toBeHidden();
  await expect(page.locator('#setIn .lg-new').first()).toHaveText('+ New list');
  await row.click();
  await expect(page.locator('#setIn .pick.le-row.open')).toHaveCount(1);
  await page.locator('#setIn .lg-new').first().click();
  await expect(page.locator('#nlIn')).toBeVisible();
  noErrors(errors);
});

test('Add note has no pin, and pinned notes stay pinned', async ({ page }) => {
  const errors = await setup(page);
  await page.evaluate(() => { S.tasks.push({ id: newId(), title: 'Old', notes: 'Old', stage: 'backlog', list: null, est: 0, subs: [], repeat: 'none', inbox: true, note: true, pin: true, created: 1 }); save(); nwPick('note'); });
  await expect(page.locator('#akNote')).toHaveAttribute('placeholder', 'Write anything');
  await expect(page.locator('#addSheet [data-akpin]')).toHaveCount(0);
  await expect(page.locator('#saveBtn')).toHaveText('Save');
  await page.locator('#akNote').fill('New note');
  await page.locator('#saveBtn').click();
  expect(await page.evaluate(() => inboxNotes().map(n => [n.title, !!n.pin]))).toEqual([['Old', true], ['New note', false]]);
  noErrors(errors);
});

test('Morning look uses the app font, a Pause button and Next', async ({ page }) => {
  const errors = await setup(page);
  await page.evaluate(() => { openVision(); vbShowOpen(); });
  await expect(page.locator('#vbShow [data-vbsn]')).toHaveText('Next');
  await page.locator('#vbShow [aria-label="Pause"]').click();
  await expect(page.locator('#vbShow [aria-label="Play"]')).toBeVisible();
  const fonts = await page.evaluate(() => [...document.querySelectorAll('#vbShow *')].map(e => getComputedStyle(e).fontFamily));
  expect(fonts.join()).not.toContain('Instrument');
  noErrors(errors);
});

test('phones cut long task titles after two lines; the task itself shows everything', async ({ page }) => {
  const errors = await setup(page);
  const title = 'A very long task title that goes on and on '.repeat(6).trim();
  await page.evaluate(t => { const x = S.tasks.find(k => k.stage === 'today' && !k.inbox); x.title = t; save(); render(); openSpaceSide(listOf(x.list).space); }, title);
  const span = page.locator('#list .row .title > span', { hasText: 'A very long' });
  const h = await span.evaluate(e => e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight));
  expect(h).toBeLessThanOrEqual(2.1);
  await span.click();
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('#detailSheet textarea, #detailSheet input')].map(e => e.value))).toContain(title);
  noErrors(errors);
});

test('Funnel: the journal shortcut is a labelled "Evening line" button', async ({ page }) => {
  const errors = await setup(page, 1400, 900);
  await page.evaluate(() => { fnFromTpl(FN_TPL[0]); openFunnel(); });
  await expect(page.locator('#fnIn [data-fnjr]')).toHaveText('Evening line');
  await page.locator('#fnIn [data-fnjr]').click();
  await expect(page.locator('#journalPg')).toHaveClass(/on/);
  noErrors(errors);
});

test('New goal: the question fits on a small phone and Enter saves', async ({ page }) => {
  const errors = await setup(page, 360, 640);
  await newGoal(page);
  const name = page.locator('#mxIn textarea[data-mxf="name"]');
  expect(await name.evaluate(e => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
  await name.fill('Grow');
  await name.press('Enter');
  expect(await page.evaluate(() => S.okrs.at(-1).name)).toBe('Grow');
  noErrors(errors);
});

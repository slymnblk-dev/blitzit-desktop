// 0.354: calm Funnel, New KPI and Stats on phones; everything else stays one tap away under ···.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

const setup = async (page, width = 390, height = 844) => {
  await page.setViewportSize({ width, height });
  const errors = await openApp(page);
  await page.evaluate(() => { Object.assign(S.cfg, { funnel: true, mx: true, motion: false }); save(); applySettings(); render(); });
  return errors;
};

test('Funnel shows one step; +1 counts without ticking your tasks; ··· reaches steps, tasks and editing', async ({ page }) => {
  const errors = await setup(page);
  await page.evaluate(() => { fnFromTpl(FN_TPL[0]); openFunnel(); });
  await expect(page.locator('#fnIn .cm-num')).toHaveText('0/2');
  await expect(page.locator('#fnIn .cm-big b')).toHaveText('Prospects');
  await expect(page.locator('#fnIn :is(.fn-bars, .fn-panel)')).toHaveCount(0);
  const mine = () => page.evaluate(() => S.tasks.filter(t => fnSteps().some(s => s.list === t.list) && t.stage === 'today').length);
  const before = await mine();
  await page.locator('[data-cmplus]').click();
  await expect(page.locator('#fnIn .cm-num')).toHaveText('1/2');
  expect(await mine()).toBe(before);                                   // your own tasks are untouched
  await page.locator('[data-cmplus]').click();
  await expect(page.locator('#fnIn .cm-big b')).toHaveText('Outreach'); // the step is full: on to the next
  await page.locator('[data-cmfn]').click();
  await page.getByText('Tasks and past days').click();
  await expect(page.locator('#fnIn .fn-bars')).toBeVisible();
  await page.locator('#fnBack').click();
  await expect(page.locator('#fnIn .cm-num')).toBeVisible();
  await page.locator('[data-cmfn]').click();
  await page.getByText('Edit steps').click();
  await expect(page.locator('#fnIn .fn-ed')).toBeVisible();
  noErrors(errors);
});

test('computers keep the full Funnel', async ({ page }) => {
  const errors = await setup(page, 1400, 900);
  await page.evaluate(() => { fnFromTpl(FN_TPL[0]); openFunnel(); });
  await expect(page.locator('#fnIn .fn-bars')).toBeVisible();
  await expect(page.locator('#fnIn .cm-num')).toHaveCount(0);
  noErrors(errors);
});

test('New KPI: a name and Add; the target line opens the rest', async ({ page }) => {
  const errors = await setup(page);
  await page.evaluate(() => { mxOpenPop(S.spaces[0].id); mxNew('kpi'); });
  await expect(page.locator('#mxIn [data-mxf="target"]')).toBeHidden();
  await expect(page.locator('#mxIn .cm-line')).toHaveText('50 a week');
  await page.locator('#mxIn [data-mxf="name"]').fill('Calls');
  await page.locator('#mxIn .cm-line').click();
  await page.locator('#mxIn [data-mxf="target"]').fill('20');
  await page.locator('#mxIn [data-mxsave]').click();
  expect(await page.evaluate(() => { const k = S.kpis.at(-1); return [k.name, k.target, k.period]; })).toEqual(['Calls', 20, 'week']);
  noErrors(errors);
});

test('Stats: one number and seven days; ··· shows all your numbers', async ({ page }) => {
  const errors = await setup(page);
  await page.evaluate(() => { openYou('stats'); });
  await expect(page.locator('#setIn .cm-week > span')).toHaveCount(7);
  await expect(page.locator('#anRange')).toHaveCount(0);
  await page.locator('[data-cmstats]').click();
  await expect(page.locator('#anRange')).toBeVisible();
  await page.locator('#youBackP').click();
  await page.locator('[data-yt="stats"]').click();
  await expect(page.locator('#setIn .cm-week')).toBeVisible();
  noErrors(errors);
});

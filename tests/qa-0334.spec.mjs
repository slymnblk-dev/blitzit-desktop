// QA pass 0.334: fixes found by the full phone + computer sweep.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

test('a funnel template or a repeat copy never becomes your default list for new tasks', async ({ page }) => {
  const errors = await openApp(page);
  const [a, b] = await page.evaluate(() => { const ls = S.lists.filter(l => l.space === S.spaces[0].id); return [ls[0].id, (ls[1] || S.lists.find(l => l.id !== ls[0].id)).id]; });
  // you add a task to list A: A becomes the default
  await page.evaluate(a => { S.tasks.push(newTask('Mine', 'today', a, 30)); save(); render(); }, a);
  expect(await page.evaluate(() => S.cfg.defList)).toBe(a);
  // a funnel template adds its own example tasks: the default stays A
  await page.evaluate(() => { S.cfg.funnel = true; fnFromTpl(FN_TPL[0]); render(); });
  expect(await page.evaluate(() => S.cfg.defList)).toBe(a);
  // a daily task in list B, then a newer one of yours in A; finishing the daily one makes a copy for tomorrow: still A
  await page.evaluate(([a, b]) => { const t = newTask('Daily walk', 'today', b, 15); t.repeat = 'daily'; S.tasks.push(t); render(); S.tasks.push(newTask('Mine again', 'today', a, 30)); render(); setStage(t, 'done'); save(); render(); }, [a, b]);
  expect(await page.evaluate(() => S.tasks.some(t => t.title === 'Daily walk' && t.showFrom > today()))).toBe(true);
  expect(await page.evaluate(() => S.cfg.defList)).toBe(a);
  noErrors(errors);
});




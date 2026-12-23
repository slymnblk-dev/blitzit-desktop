// Everyday touches: one + for everything (kinds only when modes add them) and habit starter picks.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

test('one + for everything: Task · Note by default; the habit kind when Habits is on', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.locator('#tbAdd:visible, #addBtn:visible').first().click(); // the + opens the menu (0.278)
  await page.locator('#nwMenu [data-nwk="task"]').click();
  await expect(page.locator('#addSheet')).toHaveClass(/on/);
  await expect(page.locator('#addKinds [data-ak]')).toHaveCount(4); // Task · Note · List · Space (the Inbox is on by default)
  await expect(page.locator('#saveBtn')).toHaveText('Add task');
  await page.evaluate(() => closeSheets());
  await page.evaluate(() => { S.cfg.inbox = false; save(); render(); });
  await page.waitForTimeout(300);
  await page.locator('#tbAdd:visible, #addBtn:visible').first().click(); // the + opens the menu (0.278)
  await page.locator('#nwMenu [data-nwk="task"]').click();
  expect(await page.locator('#addKinds [data-ak]').evaluateAll(b => b.map(x => x.dataset.ak))).toEqual(['task', 'list', 'space']); // Inbox off: no Note
  await page.evaluate(() => { closeSheets(); S.cfg.inbox = true; save(); render(); });

  await page.evaluate(() => {
    S.cfg.habits = true;
    save(); render();
  });
  await page.waitForTimeout(300);
  await page.locator('#tbAdd:visible, #addBtn:visible').first().click(); // the + opens the menu (0.278)
  await page.locator('#nwMenu [data-nwk="task"]').click();
  await expect(page.locator('#addKinds [data-ak]')).toHaveCount(5); // Task · Note · List · Space · Habit
  // habit
  if (await page.locator('[data-akmore]').isVisible()) await page.locator('[data-akmore]').click(); // phones: Space and Habit sit behind ··· (0.339)
  await page.locator('[data-ak="habit"]').click();
  await expect(page.locator('#saveBtn')).toHaveText('Add habit');
  await page.fill('#newTitle', 'Stretch');
  await page.locator('[data-akd="wk"]').click();
  await page.locator('#saveBtn').click();
  await expect.poll(() => page.evaluate(() => (S.habits || []).map(h => [h.name, h.days.join('')]))).toEqual([['Stretch', '12345']]);
  // note: several lines, pinned, saved to the Inbox
  await page.waitForTimeout(400);
  await page.locator('#tbAdd:visible, #addBtn:visible').first().click(); // the + opens the menu (0.278)
  await page.locator('#nwMenu [data-nwk="task"]').click();
  await expect(page.locator('#addKinds [data-ak="task"]')).toHaveClass(/on/); // every open starts on Task
  await page.locator('[data-ak="note"]').click();
  await expect(page.locator('#newTitle')).toBeHidden();
  await expect(page.locator('#saveBtn')).toBeDisabled();
  await page.fill('#akNote', 'Podcast\nAsk Sam about episode two');
  await page.locator('[data-akpin]').click();
  await page.locator('#saveBtn').click();
  await expect.poll(() => page.evaluate(() => { const t = S.tasks.find(x => x.note); return t && [t.title, t.notes, t.pin, t.inbox]; })).toEqual(['Podcast', 'Podcast\nAsk Sam about episode two', true, true]);
  noErrors(errors);
});


test('habit starter picks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => { S.cfg.habits = true; save(); openSettings(); setView = 'modes'; drawSettings(); });
  await page.locator('#setIn [data-hbpick="0"]').click();
  await page.locator('#setIn [data-hbpick="2"]').click();
  await expect(page.locator('#setIn [data-hbstart]')).toHaveText('Add 2 habits');
  await page.locator('#setIn [data-hbstart]').click();
  await expect.poll(() => page.evaluate(() => S.habits.map(h => h.name))).toEqual(['Drink water', 'Read 20 pages']);
  await expect(page.locator('#setIn .st-pick')).toHaveCount(0); // gone once you have habits
  await page.evaluate(() => closeSettings());
  noErrors(errors);
});

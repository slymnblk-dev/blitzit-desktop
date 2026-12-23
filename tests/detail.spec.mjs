// Task details: step names can be edited; focus view opens the task big in the middle.
import { test, expect } from '@playwright/test';
import { openApp, noErrors, detailsOn, taskMore } from './helpers.mjs';

test('click a step name to rename it; only the circle ticks it', async ({ page }) => {
  const errors = await openApp(page);
  await detailsOn(page);
  const id = await page.evaluate(() => { const t = S.tasks.find(x => !x.archived); t.subs = [{ id: 1, t: 'eleven', done: false }]; openDetail(t.id); return t.id; });
  const name = page.locator('#dSubs .s-t').first();
  await name.click();
  expect(await page.evaluate(id => S.tasks.find(x => x.id === id).subs[0].done, id)).toBe(false);   // clicking text doesn't tick
  await name.fill('ten');
  await name.press('Enter');
  expect(await page.evaluate(id => S.tasks.find(x => x.id === id).subs[0].t, id)).toBe('ten');
  await name.click(); await name.fill('oops'); await name.press('Escape');                      // Esc undoes the edit
  expect(await page.evaluate(id => S.tasks.find(x => x.id === id).subs[0].t, id)).toBe('ten');
  await page.locator('#dSubs .sc').first().click();
  expect(await page.evaluate(id => S.tasks.find(x => x.id === id).subs[0].done, id)).toBe(true);
  noErrors(errors);
});

test('computers: task details are one plain panel, and an old remembered wide view does not stick (0.350)', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  const errors = await openApp(page);
  await page.evaluate(() => { localStorage.setItem('detailWide', '1'); openDetail(S.tasks.find(x => !x.archived).id); });
  await expect(page.locator('#detailSheet')).toHaveClass(/on/);
  await expect(page.locator('#detailSheet')).not.toHaveClass(/wide/);
  await expect(page.locator('#dWide')).toBeHidden();
  await page.locator('#dClose').click();
  await expect(page.locator('#detailSheet')).not.toHaveClass(/on/);
  noErrors(errors);
});

test('deleting a step asks first', async ({ page }) => {
  const errors = await openApp(page);
  await detailsOn(page);
  const id = await page.evaluate(() => { const t = S.tasks.find(x => !x.archived); t.subs = [{ id: 1, t: 'one', done: false }, { id: 2, t: 'two', done: false }]; openDetail(t.id); return t.id; });
  await page.locator('#dSubs .sx').first().click();
  await expect(page.locator('#dlg')).toHaveClass(/on/);
  await page.locator('#dlgNo').click();
  expect(await page.evaluate(id => S.tasks.find(x => x.id === id).subs.length, id)).toBe(2);
  await page.locator('#dSubs .sx').first().click();
  await page.locator('#dlgYes').click();
  expect(await page.evaluate(id => S.tasks.find(x => x.id === id).subs.map(s => s.t), id)).toEqual(['two']);
  noErrors(errors);
});

test('priority: set High from task details, shows on the row, can be cleared', async ({ page }) => {
  const errors = await openApp(page);
  await detailsOn(page);
  const id = await page.evaluate(() => { const t = S.tasks.find(x => x.stage !== 'done'); openDetail(t.id); return t.id; });
  await taskMore(page);
  await expect(page.locator('#dPills [data-p="pri"]')).toContainText('Priority');
  await page.locator('#dPills [data-p="pri"]').click();
  await page.locator('#dPicker .pk', { hasText: 'High' }).click();
  expect(await page.evaluate(id => S.tasks.find(t => t.id === id).pri, id)).toBe('high');
  await expect(page.locator('#dPills [data-p="pri"]')).toContainText('High');
  await page.evaluate(() => closeSheets());
  await expect(page.locator(`.row[data-id="${id}"]`).first()).toHaveClass(/pr-high/); // Ring look
  await page.evaluate(id => openDetail(id), id);
  await taskMore(page);
  await page.locator('#dPills [data-p="pri"]').click();
  await page.locator('#dPicker .pk', { hasText: 'None' }).click();
  expect(await page.evaluate(id => S.tasks.find(t => t.id === id).pri, id)).toBeUndefined();
  noErrors(errors);
});

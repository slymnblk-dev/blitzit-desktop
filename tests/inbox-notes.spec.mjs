// Inbox: tasks and notes. Capture either kind, edit a note in a calm popup
// (it saves as you type), pin it, turn it into a task, delete it. Notes never reach a board.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

test('inbox: add tasks and notes, filter, edit, pin, turn into a task, delete', async ({ page }) => {
  await page.setViewportSize({ width: 1300, height: 860 });
  const errors = await openApp(page);
  await page.evaluate(() => { S.cfg.inbox = true; S.tasks = S.tasks.filter(t => !t.inbox); save(); openInbox(); });
  // a task: the one capture bar on top (Task by default)
  await page.fill('#ibNew', 'Call the bank');
  await page.keyboard.press('Enter');
  await expect(page.locator('#inboxPg .ib-list .row')).toHaveCount(1);
  // a note: the capture bar switches to Note; Shift+Enter makes a new line, Enter adds it
  await page.fill('#ibNew', 'Gift ideas');                                           // 0.350: the Task | Note switch shows once you type
  await page.locator('#inboxPg [data-ibk="note"]').first().click();
  await expect(page.locator('#ibNewN')).toBeFocused();
  await page.locator('#ibNewN').press('End');
  await page.keyboard.press('Shift+Enter');
  await page.keyboard.type('A good book');
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => S.tasks.some(t => t.note))).toBe(true);
  const n = await page.evaluate(() => S.tasks.find(t => t.note));
  expect([n.title, n.notes, n.inbox, n.list]).toEqual(['Gift ideas', 'Gift ideas\nA good book', true, null]);
  await expect(page.locator('#inboxPg .ib-note b')).toHaveText('Gift ideas');
  expect(await page.evaluate(() => [inboxItems().length, inboxNotes().length, S.tasks.filter(t => t.note && shown(t)).length])).toEqual([1, 1, 0]);
  // two halves, no tabs and no Sort; grouped by the day they were added, and a day folds away
  await expect(page.locator('#inboxPg .ib2-cap')).toHaveText(['To sort1', 'Notes1']);
  await expect(page.locator('#inboxPg .ib-fc, #inboxPg [data-ibsort]')).toHaveCount(0);
  await expect(page.locator('#inboxPg .ib2-day[data-ibfold]')).toHaveCount(2);
  await page.locator('#inboxPg .ib2-day[data-ibfold^="t:"]').click();
  await expect(page.locator('#inboxPg .ib-list .row')).toHaveCount(0);
  await page.locator('#inboxPg .ib2-day[data-ibfold^="t:"]').click();
  await expect(page.locator('#inboxPg .ib-list .row')).toHaveCount(1);
  // edit in the popup: it saves as you type; pin it
  await page.locator('#inboxPg .ib-note').click();
  await expect(page.locator('#nbEd')).toHaveClass(/on/);
  await page.locator('#nbText').press('End');
  await page.keyboard.type(' and tea');
  await page.locator('#nbPin').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#nbEd')).not.toHaveClass(/on/);
  await expect(page.locator('#inboxPg')).toHaveClass(/on/); // Escape closed only the note
  expect(await page.evaluate(() => { const t = S.tasks.find(x => x.note); return [t.notes, t.pin]; })).toEqual(['Gift ideas\nA good book and tea', true]);
  await expect(page.locator('#inboxPg .ib-note.pin')).toHaveCount(1);
  // turn into a task: the first line is the title, the rest its notes
  await page.locator('#inboxPg .ib-note').click();
  await page.locator('#nbTask').click();
  const t = await page.evaluate(() => S.tasks.find(x => x.title === 'Gift ideas'));
  expect([t.note, t.notes, t.inbox]).toEqual([false, 'A good book and tea', true]);
  await expect(page.locator('#inboxPg .ib-list .row')).toHaveCount(2);
  // a note emptied in the editor goes away; a note can be deleted (asks first)
  await page.evaluate(() => { S.tasks.push({ id: 777, title: 'Temp', stage: 'backlog', list: null, est: 0, subs: [], notes: 'Temp', repeat: 'none', inbox: true, note: true, created: Date.now() }); save(); render(); });
  await page.locator('#inboxPg [data-ibnote="777"]').click();
  await page.locator('#nbDel').click();
  await page.locator('#dlgYes').click();
  expect(await page.evaluate(() => S.tasks.some(x => x.id === 777))).toBe(false);
  // ⋯ on a task: turn it into a note (its name becomes the first line); ⋯ on a note: pin, then delete
  const tid = await page.evaluate(() => S.tasks.find(x => x.inbox && !x.note && x.title === 'Call the bank').id);
  await page.locator(`#inboxPg [data-ibm="${tid}"]`).click();
  await page.locator('#cxPop button', { hasText: 'Turn into a note' }).click();
  expect(await page.evaluate(id => { const x = S.tasks.find(y => y.id === id); return [x.note, x.notes]; }, tid)).toEqual([true, 'Call the bank']);
  await page.locator(`#inboxPg [data-ibm="${tid}"]`).click();
  await page.locator('#cxPop button', { hasText: 'Pin to the top' }).click();
  await expect(page.locator('#inboxPg .ib-note.pin')).toHaveCount(1);
  await page.locator(`#inboxPg [data-ibm="${tid}"]`).click();
  await page.locator('#cxPop button', { hasText: 'Delete note' }).click();
  await page.locator('#dlgYes').click();
  expect(await page.evaluate(id => S.tasks.some(x => x.id === id), tid)).toBe(false);
  // the tab bar shows how many tasks wait (notes don't need sorting)
  await page.evaluate(() => { S.tasks.push({ id: 778, title: 'N', stage: 'backlog', list: null, est: 0, subs: [], notes: 'N', repeat: 'none', inbox: true, note: true, created: Date.now() }); save(); closeInbox(); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => goHome());
  await expect(page.locator('#tbInbox .tb-n')).toHaveText('1');
  noErrors(errors);
});

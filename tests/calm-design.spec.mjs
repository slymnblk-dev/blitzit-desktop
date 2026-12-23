// 0.350: the approved calm screens on phones and computers, and the Minimal (default) / Bold board.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

const start = async (page, desk) => {
  await page.setViewportSize(desk ? { width: 1280, height: 800 } : { width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => {
    const d = demoSet(); S.spaces = d.spaces; S.lists = d.lists; S.tasks = d.tasks;
    Object.assign(S.cfg, { habits: true, journal: true, inbox: true, mx: true, funnel: true, theme: 'dark' });
    save(); applySettings(); goHome(); render();
  });
  return errors;
};
const openWork = page => page.evaluate(() => { openSpace(S.spaces[0].id); S.stage = 'today'; render(); });

for (const desk of [false, true]) {
  const where = desk ? 'computer' : 'phone';

  test(`${where}: the board is Minimal by default, Bold brings the old one back and is remembered`, async ({ page }) => {
    const errors = await start(page, desk);
    await openWork(page);
    await expect(page.locator('body')).toHaveClass(/board-min/);
    if (!desk) {
      await expect(page.locator('#cmListHead h1')).toBeVisible();
      await expect(page.locator('#hero > h1')).toBeHidden();
      expect((await page.locator('#goBtn').boundingBox()).width).toBeLessThan(70);
    }
    await page.evaluate(() => { openSettings(); });
    await page.locator('[data-page="appearance"]').first().click();
    await page.getByRole('button', { name: 'Bold', exact: true }).or(page.locator('.cm-board :text-is("Bold")')).first().click();
    await expect(page.locator('body')).not.toHaveClass(/board-min/);
    await expect(page.locator('#cmListHead')).toBeHidden();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('blitzit-v1')).cfg.boardStyle)).toBe('bold');
    noErrors(errors);
  });

  test(`${where}: Settings is a list of plain rows with the label left and the arrow right`, async ({ page }) => {
    const errors = await start(page, desk);
    await page.evaluate(() => openSettings());
    const row = page.locator('#setIn .cm-row[data-page="appearance"]');
    await expect(row).toBeVisible();
    // measured in one go: the page may still be sliding in
    expect(await row.evaluate(r => r.getBoundingClientRect().right - r.querySelector('.cm-end').getBoundingClientRect().right)).toBeLessThan(20);
    noErrors(errors);
  });

  test(`${where}: Journal asks one thing; the calendar waits under Past entries`, async ({ page }) => {
    const errors = await start(page, desk);
    await page.evaluate(() => openJournal());
    await expect(page.locator('#jrIn .jr-cal')).toBeHidden();
    await page.locator('[data-cmpast]').click();
    await expect(page.locator('#jrIn .jr-cal')).toBeVisible();
    await expect(page.locator('#jrIn')).not.toContainText('Morning ·');
    noErrors(errors);
  });

  test(`${where}: on Habits the + starts a new habit`, async ({ page }) => {
    const errors = await start(page, desk);
    await page.evaluate(() => openRhythm());
    await page.locator(desk ? '#nwFab' : '#tbAdd').click();
    // phones use the add sheet, computers the habit editor
    await expect(page.getByRole('button', { name: 'Add habit' })).toBeVisible();
    noErrors(errors);
  });
}

test('computer: Task details uses the three chips', async ({ page }) => {
  const errors = await start(page, true);
  await openWork(page);
  await page.getByText('Plan the Q1 roadmap').first().click();
  await expect(page.locator('#dNotes')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Focus', exact: true }).last()).toBeVisible();
  noErrors(errors);
});

test('Welcome is one screen: Get started makes Work and Personal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => { S.spaces = []; S.lists = []; S.tasks = []; openIntro(false); });
  await expect(page.locator('#inNext')).toHaveText('Get started');
  await page.locator('#inNext').click();
  expect(await page.evaluate(() => S.spaces.map(s => s.name))).toEqual(['Work', 'Personal']);
  noErrors(errors);
});

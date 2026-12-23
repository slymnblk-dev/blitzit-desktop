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
      await expect(page.locator('#goBtn')).toBeHidden();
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

// 0.351: Modes as one plain list; no Start button on the phone's Minimal board; swipe right to focus
const swipeRight = async (page, n) => {
  const b = await page.locator('#list .row-in').nth(n).boundingBox(), y = b.y + b.height / 2;
  await page.mouse.move(b.x + 100, y); await page.mouse.down();
  await page.mouse.move(b.x + 260, y, { steps: 8 }); await page.mouse.up();
};

test('phone: swipe right on a Today task focuses on it first, without completing it', async ({ page }) => {
  const errors = await start(page, false);
  await openWork(page);
  await expect(page.locator('#goBtn')).toBeHidden();
  await expect(page.locator('#cmHint')).toBeVisible();
  const second = await page.locator('#list .row-in').nth(1).innerText();
  await swipeRight(page, 1);
  await expect(page.locator('#focus')).toHaveClass(/on/);
  const got = await page.evaluate(() => ({ first: F.q[0].title, n: F.q.length, done: S.tasks.filter(t => t.stage === 'done').length }));
  expect(second).toContain(got.first);
  expect(got.n).toBeGreaterThan(1);
  expect(got.done).toBe(0);
  await expect(page.locator('#cmHint')).toBeHidden();
  noErrors(errors);
});

test('phone Bold board keeps its button and swipe right still completes', async ({ page }) => {
  const errors = await start(page, false);
  await page.evaluate(() => { S.cfg.boardStyle = 'bold'; save(); });
  await openWork(page);
  await expect(page.locator('#goBtn')).toBeVisible();
  await expect(page.locator('#cmHint')).toBeHidden();
  await swipeRight(page, 0);
  await expect.poll(() => page.evaluate(() => S.tasks.filter(t => t.stage === 'done').length)).toBe(1);
  expect(await page.evaluate(() => F.on)).toBe(false);
  noErrors(errors);
});

for (const desk of [false, true]) {
  test(`${desk ? 'computer' : 'phone'}: Modes is one list; options sit one tap away and Back returns`, async ({ page }) => {
    const errors = await start(page, desk);
    await page.evaluate(() => { openSettings(); setView = 'modes'; drawSettings(); });
    await expect(page.locator('#setIn .cm-md')).toHaveCount(6);
    await expect(page.locator('#setIn [data-k="hwStyle"]')).toHaveCount(0);
    await page.locator('#setIn [data-page="md-habits"]').click();
    await expect(page.locator('#setIn h1')).toHaveText('Habits');
    await expect(page.locator('#setIn')).toContainText('Show on Home');
    await page.locator('#setIn [data-page="habits"]').click();
    await page.locator('#subBack').click();
    await expect(page.locator('#setIn h1')).toHaveText('Habits');
    await page.locator('#subBack').click();
    await expect(page.locator('#setIn h1')).toHaveText('Modes');
    await page.locator('#setIn [data-md="journal"] [data-tg]').click();
    await expect.poll(() => page.evaluate(() => S.cfg.journal)).toBe(false); // switches apply after their slide
    noErrors(errors);
  });
}

test('phone Minimal board: lists and space editing are under ···, and Inbox can switch to a note', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => openSpace(S.spaces[0].id));
  await page.locator('#topMore').click();
  await page.locator('#topPop [data-tpm="lists"]').click();
  await expect(page.locator('#listSheet')).toHaveClass(/on/);
  await page.evaluate(() => { closeSheets(); S.cfg.inbox = true; save(); openInbox(); });
  await page.locator('#tbAdd').click();
  await page.fill('#ibNew', 'An idea');
  await page.locator('#inboxPg [data-ibk="note"]').first().click();
  await expect(page.locator('#ibNewN')).toHaveValue('An idea');
  noErrors(errors);
});

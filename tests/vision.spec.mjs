// Vision board: an optional mode (0.309). Board per year, photo / quote / word / goal cards, Morning look, Home card, wallpaper.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

const phone = page => page.setViewportSize({ width: 390, height: 844 });
const desk = page => page.setViewportSize({ width: 1400, height: 900 });
// a tiny real PNG (2x2) to upload
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDK+mmyAAAAABJRU5ErkJggg==', 'base64');
const on = (page, extra = {}) => page.evaluate(x => { Object.assign(S.cfg, { vision: true, motion: false, vSeeded: 1 }, x); save(); applySettings(); goHome(); }, extra);
const cards = page => page.evaluate(() => S.vision.map(c => [c.k, c.t]));

test('off by default; Settings → Modes (Beta) turns it on: a phone tab and a sidebar item on computers', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  expect(await page.evaluate(() => [!!S.cfg.vision, tabsList().some(t => t[0] === 'vision')])).toEqual([false, false]);
  await page.evaluate(() => { S.cfg.vSeeded = 1; save(); }); // the sample board has its own test
  await page.evaluate(() => { openSettings(); setView = 'modes'; drawSettings(); });
  await page.locator('#setIn .md-card[data-md="vision"] [data-tg="vision"]').click();
  await expect.poll(() => page.evaluate(() => S.cfg.vision)).toBe(true);
  await page.evaluate(() => { closeSettings(); goHome(); });
  expect(await page.evaluate(() => tabsList().map(t => t[0]))).toContain('vision');
  await page.evaluate(() => tbGo('vision'));
  await expect(page.locator('#visionPg.on')).toBeVisible();
  await expect(page.locator('#visionPg .vb-empty')).toBeVisible();
  await desk(page);
  await page.evaluate(() => { closeVision(); goHome(); render(); });
  await page.locator('#sVision').click();
  await expect(page.locator('#visionPg.on')).toBeVisible();
  // turning the mode off closes the page; data stays
  await page.evaluate(() => { S.vision.push({ id: 5, k: 'word', t: 'Brave', year: new Date().getFullYear() }); setCfg('vision', false); });
  await expect(page.locator('#visionPg.on')).toHaveCount(0);
  expect(await page.evaluate(() => S.vision.length)).toBe(1);
  noErrors(errors);
});

test('add a quote, a word (only one a year), edit, move and delete with Undo; the + on the board adds a card', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await on(page);
  await page.evaluate(() => openVision());
  await page.locator('#visionPg [data-vbnew="quote"]').click();
  await expect(page.locator('#vbSheet.on')).toBeVisible();
  await expect(page.locator('#vbSave')).toBeDisabled();
  await page.locator('#vbText').fill('Small steps, every day.');
  await page.locator('#vbSave').click();
  expect(await page.evaluate(() => [S.vision[0].k, S.vision[0].t, S.vision[0].c])).toEqual(['quote', 'Small steps, every day.', '#FF8A5B']);
  // the + in the tab bar adds a card while on the board
  await page.locator('#tbAdd:visible, #addBtn:visible').first().click();
  await expect(page.locator('#vbSheet.on')).toBeVisible();
  await page.locator('#vbSheet [data-vbk="word"]').click();
  await page.locator('#vbText').fill('Brave');
  await page.keyboard.press('Enter');
  await expect(page.locator('#visionPg .vb-sub .vb-word')).toHaveText('Brave');
  // a second word is not offered
  await page.evaluate(() => openVbCard(null));
  await expect(page.locator('#vbSheet [data-vbk="word"]')).toBeDisabled();
  await page.evaluate(() => closeSheets());
  // edit: tap the card
  await page.locator('#visionPg .vb-quote').click();
  await page.locator('#vbText').fill('Every day, a little.');
  await page.locator('#vbSave').click();
  expect(await page.evaluate(() => S.vision.find(c => c.k === 'quote').t)).toBe('Every day, a little.');
  // delete, then Undo
  await page.locator('#visionPg .vb-word').click();
  await page.locator('#vbSheet [data-vbdel]').click();
  expect(await cards(page)).toEqual([['quote', 'Every day, a little.']]);
  await page.locator('#undoBtn').click();
  expect((await cards(page)).length).toBe(2);
  noErrors(errors);
});

test('a photo is shrunk, kept on this device, and still there after a reload; other devices see a calm placeholder', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await on(page);
  await page.evaluate(() => openVision());
  await page.locator('#visionPg [data-vbnew="photo"]').click();
  await page.locator('#vbFile').setInputFiles({ name: 'beach.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.locator('#vbSheet .vb-pick img')).toBeVisible();
  await expect(page.locator('#vbSheet #vbText')).toHaveCount(0);                  // no caption field
  await page.locator('#vbSave').click();
  await expect(page.locator('#visionPg .vb-photo img')).toBeVisible();
  const id = await page.evaluate(() => S.vision[0].id);
  // the photo itself never goes into the synced data
  expect(await page.evaluate(() => JSON.stringify(localDoc()).includes('data:image'))).toBe(false);
  expect(await page.evaluate(() => localDoc().vision.length)).toBe(1);
  await page.reload();
  await page.waitForFunction(() => typeof S === 'object');
  await page.evaluate(() => openVision());
  await expect(page.locator('#visionPg .vb-photo img')).toBeVisible();
  // a card whose photo isn't on this device
  await page.evaluate(i => { vbDB.del(i); delete vbImg[i]; drawVision(); }, id);
  await expect(page.locator('#visionPg .vb-miss')).toContainText('Photo is on another device');
  noErrors(errors);
});

test('calm board (0.354): no areas, pins, sizes, colours, captions or ideas; older cards keep their data; 40 cards is the most', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await on(page);
  await page.evaluate(() => { const y = new Date().getFullYear(); S.vision = [
    { id: 1, k: 'quote', t: 'Run', area: 'Health', pin: true, size: 'l', year: y, ord: 0 }, { id: 2, k: 'art', a: 'travel', t: 'Japan', size: 's', year: y, ord: 1 },
    { id: 3, k: 'word', t: 'Grow', year: y, ord: 2 }]; save(); openVision(); });
  await expect(page.locator('#visionPg .vb-sub .vb-word')).toHaveText('Grow');            // the word sits under the title, not on a card
  await expect(page.locator('#visionPg .vb-grid .vb-c[data-vbe]')).toHaveCount(2);
  await expect(page.locator('#visionPg :is(.vb-chips, .vb-pins, .vb-cap)')).toHaveCount(0);
  const boxes = await page.locator('#visionPg .vb-grid .vb-c[data-vbe]').evaluateAll(c => c.map(e => [e.offsetHeight, e.offsetWidth, getComputedStyle(e).transform]));
  expect(boxes[0]).toEqual(boxes[1]);
  expect(boxes[0][2]).toBe('none');
  await page.locator('#visionPg [data-vbe="1"]').click();
  await expect(page.locator('#vbSheet :is([data-vbpin], [data-vba], [data-vbsz], [data-vbc], [data-vbq], select)')).toHaveCount(0);
  await page.locator('#vbSave').click();
  expect(await page.evaluate(() => [S.vision[0].area, S.vision[0].pin])).toEqual(['Health', true]);
  await page.evaluate(() => { const y = new Date().getFullYear(); for (let i = 4; i <= 40; i++) S.vision.push({ id: i, k: 'quote', t: 'Q' + i, year: y, ord: i }); save(); drawVision(); openVbCard(null); });
  await expect(page.locator('#vbSheet.on')).toHaveCount(0);
  noErrors(errors);
});

test('Morning look plays the board full screen (next, pause, Esc); Home shows today\'s vision', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await on(page);
  await page.evaluate(() => { const y = new Date().getFullYear(); S.vision = [{ id: 1, k: 'quote', t: 'One', year: y, ord: 0 }, { id: 2, k: 'word', t: 'Brave', year: y, ord: 1 }]; save(); goHome(); render(); });
  await expect(page.locator('#homeView .vb-home')).toHaveCount(0);                // 0.318: off by default
  await page.evaluate(() => { S.cfg.vHome = true; save(); render(); });
  await expect(page.locator('#homeView .vb-home')).toBeVisible();
  await page.locator('#homeView .vb-home [data-vbopen]').click();
  await expect(page.locator('#visionPg.on')).toBeVisible();
  await page.locator('#visionPg [data-cmmore]').click();                             // 0.350: filters and morning look sit under ···
  await page.locator('#visionPg [data-vbplay]').click();
  await expect(page.locator('#vbShow.on')).toBeVisible();
  await expect(page.locator('#vbShow .vb-top')).toContainText('1 of 2');
  await page.locator('#vbShow [data-vbsp]').click();
  await expect(page.locator('#vbShow [data-vbsp]')).toHaveAttribute('aria-label', 'Play');
  await page.locator('#vbShow [data-vbsn]').click();
  await expect(page.locator('#vbShow .vb-sw2 b')).toHaveText('Brave');
  await page.keyboard.press('Escape');
  await expect(page.locator('#vbShow.on')).toHaveCount(0);
  await expect(page.locator('#visionPg.on')).toBeVisible();      // Esc closed only the slideshow
  await expect(page.locator('#visionPg [data-vbwall]')).toHaveCount(0);   // wallpaper export was removed (0.313)
  await expect(page.locator('#visionPg .vb-head .pg-eye')).toHaveCount(0); // no "Your 2026" above the title
  // Classic and Flow both draw the board
  await page.evaluate(() => { S.cfg.ui = 'flow'; applySettings(); drawVision(); });
  await expect(page.locator('#visionPg .vb-c[data-vbe]')).toHaveCount(1);         // the word reads under the title
  noErrors(errors);
});

test('boards per year: a new board for next year starts empty; this year keeps its cards', async ({ page }) => {
  await desk(page);
  const errors = await openApp(page);
  await on(page);
  const y = await page.evaluate(() => { const y = new Date().getFullYear(); S.vision = [{ id: 1, k: 'quote', t: 'Now', year: y, ord: 0 }]; save(); openVision(); return y; });
  // the year picker sits where Back would be (no Back on computers: Vision has no parent page)
  await expect(page.locator('#vbBack')).toBeHidden();
  await page.locator('#vbYearBtn').click();
  await expect(page.locator('#visionPg .vb-ym')).toBeVisible();
  await page.keyboard.press('Escape');                                   // closes the menu, not the page
  await expect(page.locator('#visionPg .vb-ym')).toHaveCount(0);
  await expect(page.locator('#visionPg.on')).toBeVisible();
  await page.locator('#vbYearBtn').click();
  await page.locator(`#visionPg .vb-ynew[data-vby="${y + 1}"]`).click();
  await expect(page.locator('#visionPg .vb-empty')).toBeVisible();
  await expect(page.locator('#vbYearBtn')).toContainText(`${y + 1}`);
  await page.locator('#vbYearBtn').click();
  await page.locator(`#visionPg .vb-ym [data-vby="${y}"]`).click();
  await expect(page.locator('#visionPg .vb-quote')).toHaveCount(1);
  noErrors(errors);
});

test('QA: no native dropdowns, switching kind keeps what you typed, a long word fits, no Back on phones', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await on(page);
  await page.evaluate(() => openVision());
  await expect(page.locator('#visionPg select')).toHaveCount(0);
  await page.locator('#visionPg [data-vbnew="quote"]').click();
  await page.locator('#vbText').fill('Keep me');
  await page.locator('#vbSheet [data-vbk="art"]').click();
  await page.locator('#vbSheet [data-vbk="quote"]').click();
  await expect(page.locator('#vbText')).toHaveValue('Keep me');
  await page.locator('#vbSave').click();
  await page.evaluate(() => { S.vision.push({ id: 77, k: 'word', t: 'Extraordinary', year: vbYear, ord: 9 }); save(); drawVision(); });
  expect(await page.evaluate(() => { const w = document.querySelector('#visionPg .vb-word'); return w.getBoundingClientRect().right <= innerWidth && w.getClientRects().length === 1; })).toBe(true);
  await expect(page.locator('#vbBack')).toBeHidden();
  noErrors(errors);
});

test('first visit: a sample board of illustrations and quotes; Clear examples empties it; editing an example makes it yours; illustrations can be added', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => { Object.assign(S.cfg, { vision: true, motion: false }); delete S.cfg.vSeeded; S.vision = []; save(); applySettings(); openVision(); });
  await page.locator('#visionPg [data-cmmore]').click();                             // the examples note sits under ···
  await expect(page.locator('#visionPg .vb-exb')).toBeVisible();
  expect(await page.evaluate(() => [S.vision.length, S.vision.every(c => c.sample), S.vision.filter(c => c.k === 'art').length])).toEqual([8, true, 5]);
  await expect(page.locator('#visionPg .vb-art svg').first()).toBeVisible();
  // editing an example makes it a real card
  await page.locator('#visionPg .vb-quote').first().click();
  await page.locator('#vbSave').click();
  expect(await page.evaluate(() => S.vision.filter(c => !c.sample).length)).toBe(1);
  await page.locator('#visionPg [data-vbclear]').click();
  expect(await page.evaluate(() => S.vision.map(c => c.k))).toEqual(['quote']);
  await expect(page.locator('#visionPg .vb-exb')).toHaveCount(0);
  // never seeded twice
  await page.evaluate(() => { S.vision = []; save(); closeVision(); openVision(); });
  expect(await page.evaluate(() => S.vision.length)).toBe(0);
  // add an illustration card
  await page.locator('#visionPg [data-vbnew="photo"]').click();
  await page.locator('#vbSheet [data-vbk="art"]').click();
  await expect(page.locator('#vbSave')).toBeDisabled();
  await page.locator('#vbSheet [data-vbart="travel"]').click();
  await page.locator('#vbSave').click();
  expect(await page.evaluate(() => [S.vision[0].k, S.vision[0].a, S.vision[0].t])).toEqual(['art', 'travel', '']);
  noErrors(errors);
});

test('Home card switch in Modes; long quotes stay inside their tile', async ({ page }) => {
  await phone(page);
  const errors = await openApp(page);
  await on(page);
  await page.evaluate(() => { const y = new Date().getFullYear(); S.vision = [{ id: 'a', k: 'quote', t: 'Kdkdkdkdkdkdkdkdkdkdkdkdkdkdkd', year: y, ord: 1 }]; save(); openVision(); });
  expect(await page.locator('#visionPg [data-vbe="a"]').evaluate(e => e.querySelector('.vb-qt').scrollWidth <= e.clientWidth + 1)).toBe(true);
  await page.evaluate(() => { closeVision(); goHome(); render(); });
  await expect(page.locator('#homeView .vb-home')).toHaveCount(0);
  await page.evaluate(() => { openSettings(); setView = 'md-vision'; drawSettings(); });
  await page.locator('#setIn [data-tg="vHome"]').evaluate(b => b.click());
  await expect.poll(() => page.evaluate(() => S.cfg.vHome)).toBe(true);
  noErrors(errors);
});

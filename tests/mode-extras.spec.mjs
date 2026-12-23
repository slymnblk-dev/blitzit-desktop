// Mode extras: Plan (tomorrow, calendar import, resize), Routines (reminder, counts as a habit, Home card),
// Journal (link a task, evening reminder, search).
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

const ICS = (d0, d1) => `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:Team stand-up
DTSTART:${d0}T093000
DTEND:${d0}T094500
RRULE:FREQ=DAILY
END:VEVENT
BEGIN:VEVENT
SUMMARY:Dentist
DTSTART:${d1}T140000
DURATION:PT1H
END:VEVENT
BEGIN:VEVENT
SUMMARY:Holiday
DTSTART;VALUE=DATE:${d0}
END:VEVENT
END:VCALENDAR`;



test('Journal: link a task, search, evening reminder', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await openApp(page);
  await page.evaluate(() => { S.cfg.journal = true; S.cfg.tabs = ['journal'];
    const d = new Date(); d.setDate(d.getDate() - 3); S.journal = [{ id: 9, d: dkey(d), am: 'Call the bank first thing', pm: 'Ran by the river', mood: 4, en: [] }];
    save(); applySettings(); goHome(); });
  await page.locator('#tabBar [data-tab="journal"]').click();
  // link a task to the morning line (under "Past entries" since 0.350)
  await page.locator('#journalPg [data-cmpast]').click();
  await page.locator('#journalPg [data-jrlink]').click();
  const first = await page.locator('#cxPop button').first().textContent();
  await page.locator('#cxPop button').first().click();
  await expect(page.locator('#journalPg .jr-lk[data-jrtask]')).toContainText(first.trim());
  // finishing the task ticks it
  await page.evaluate(() => { const t = S.tasks.find(x => x.id === jrGet(today()).task); setStage(t, 'done'); save(); render(); });
  await expect(page.locator('#journalPg .jr-lk.done')).toHaveCount(1);
  await page.locator('#journalPg [data-jrunlink]').click();
  await expect(page.locator('#journalPg .jr-lk[data-jrtask]')).toHaveCount(0);
  // search
  await page.locator('#jrQ').fill('river');
  await expect(page.locator('#jrRows .jr-ent')).toHaveCount(1);
  await expect(page.locator('#jrRows mark')).toHaveText('river');
  await page.locator('#jrQ').fill('nothing like this');
  await expect(page.locator('#jrRows .jr-none')).toBeVisible();
  await page.locator('#jrQ').fill('');
  // evening reminder: on in Settings, fires when the evening line is empty
  await page.evaluate(() => { setCfg('jRem', true); const m = Math.max(0, remNow() - 1); S.cfg.jRemAt = String(m / 60 | 0).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); closeSettings(); remFired = {}; remTick(); });
  await expect(page.locator('#remCard')).toContainText('what went well');
  await page.locator('#remCard [data-remlater]').click();
  await expect(page.locator('#remCard')).not.toHaveClass(/on/);
  expect(await page.evaluate(() => remSnooze.jr - remNow())).toBe(10);
  noErrors(errors);
});

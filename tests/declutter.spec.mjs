// 0.346 declutter: removed designs and modes stay gone; data and settings saved by older versions are kept and never break the app.
import { test, expect } from '@playwright/test';
import { openApp, noErrors } from './helpers.mjs';

for (const [name, w, h] of [['phone', 390, 844], ['computer', 1300, 860]]) {
  test(`old settings and saved data boot cleanly after the declutter (${name})`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const errors = await openApp(page);
    await page.evaluate(() => {
      Object.assign(S.cfg, { ui: 'flow', focusStyle: 'tide', ltTheme: 'porcelain', dtTheme: 'midnight', goals: true, wins: true, routines: true, plan: true,
        closeDay: true, habits: true, journal: true, vision: true, tabs: ['goals', 'wins', 'routines'] });
      S.goals = [{ id: 'g1', name: 'Half marathon', e: '', space: null, why: '', due: '', created: Date.now(), star: true, ms: [{ id: 'm1', t: '10 km', done: false }] }];
      save();
    });
    await page.reload();
    await page.waitForFunction(() => typeof S !== 'undefined' && document.getElementById('tabBar'));
    await page.evaluate(() => { goHome(); render(); });
    expect(await page.evaluate(() => S.goals.map(g => g.name))).toEqual(['Half marathon']); // hidden, not deleted
    const left = await page.evaluate(() => ['openGoals', 'openWins', 'openPlan', 'openReview', 'openCloseDay', 'startTide'].filter(f => typeof window[f] === 'function'));
    expect(left).toEqual([]);
    for (const id of ['#goalsPg', '#winsPg', '#routinesPg', '#planPg', '#tide', '.ns-card', '#tbGoals', '#tbWins']) await expect(page.locator(id)).toHaveCount(0);
    expect(await page.evaluate(() => tabsList().map(t => t[0]).filter(k => ['goals', 'wins', 'routines'].includes(k)))).toEqual([]);
    expect(await page.evaluate(() => [document.documentElement.dataset.lt, document.documentElement.dataset.dt])).toEqual(['sand', 'graphite']);
    await page.evaluate(() => openSettings());
    await expect(page.locator('#setIn')).not.toContainText(/Flow|Wave|Goals|Routines|Weekly review/);
    noErrors(errors);
  });
}

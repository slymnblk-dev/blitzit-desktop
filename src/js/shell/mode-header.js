/* ---------- One header for every mode (0.337) ----------
   Left: the title and one summary line. Right: an optional period switch (‹ This week ›), quiet extras,
   and ONE main button in coral. Phones: the same, the right side wraps under the title.
   mhHead({title, h1cls, cls, sum, sumcls, period, extra, main}) — period: {label, prev, next, prevOff, nextOff, prevLbl, nextLbl, aria}
   (prev/next are attribute strings such as 'data-wnw="-1"', so each mode keeps its own click handlers). */
function mhPeriod(p){if(!p)return '';
  return `<div class="mh-per" role="group" aria-label="${esc(p.aria||'Period')}"><button class="mh-pb" ${p.prev} aria-label="${esc(p.prevLbl||'Previous')}"${p.prevOff?' disabled':''}>${ARR_L}</button><span class="mh-pl">${esc(p.label)}</span><button class="mh-pb" ${p.next} aria-label="${esc(p.nextLbl||'Next')}"${p.nextOff?' disabled':''}>${ARR_R}</button></div>`}
const mhMain=m=>m?`<button class="mh-go ${m.cls||''}" ${m.attr||''}>${m.label}</button>`:'';
function mhHead(o){const right=mhPeriod(o.period)+(o.extra||'')+mhMain(o.main);
  return `<div class="mh ${o.cls||''}"><div class="mh-t"><h1 class="mh-h ${o.h1cls||''}">${o.title}</h1>${o.sum?`<div class="pg-sum mh-sum ${o.sumcls||''}">${o.sum}</div>`:''}</div>${right?`<div class="mh-r">${right}</div>`:''}</div>`}

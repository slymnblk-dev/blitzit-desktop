/* ---------- Habits page: calm views with motion ----------
   Week grid (default) or Sunrise, picked under ⋯ → View (Settings → Modes too).
   Completed things use the brand colour (--today); green stays for switches in Settings.
   Data, sheets and actions live in modes/habits/habits.js. */
var gRen=null,gSubAdd=null,hpWeek=0,hpMenu=false,hgT=null,hpHtml='',hpTapAt={},gbPrev=null,gdHtml='',gTickBusy=new Set(),gSelId=null,gAddMs=false,gmeOn=false,gSubOpen=new Set();
const CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const DOTS_V='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
const ARR_L='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const ARR_R='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const hpView=()=>C().hbView==='sun'?'sun':'grid';
const mItem=(attr,label,on)=>`<button ${attr} role="menuitemradio" aria-checked="${!!on}" class="pm-opt${on?' on':''}"><span class="pm-ck">${on?CK:''}</span>${label}</button>`;
/* ---------- one small ⋯ menu for any row or card: cxOpen(button, [{t,ic,act,warn,sub:()=>items}, {sep:1}, {lbl}]) ---------- */
document.body.insertAdjacentHTML('beforeend','<div class="cx-pop" id="cxPop" role="menu"></div>');
let cxIt=null,cxAt=null;
function cxOpen(at,items){
  if(cxAt&&cxAt!==at)cxAt.setAttribute('aria-expanded','false');cxAt=at;cxIt=items;const p=$('cxPop');
  p.innerHTML=items.map((it,i)=>it.sep?'<span class="pm-sep"></span>':it.lbl?`<span class="pm-lbl">${esc(it.lbl)}</span>`
    :`<button role="menuitem" data-cx="${i}"${it.warn?' class="warn"':''}${it.dis?' disabled':''}><span class="lpm-i">${it.ic||''}</span><span class="cx-t">${esc(it.t)}</span>${it.sub?'<span class="cx-go">›</span>':''}</button>`).join('');
  p.classList.add('on');at.setAttribute('aria-expanded','true');cxPlace();
  haptic(5);const b=p.querySelector('button:not([disabled])');if(b)b.focus({preventScroll:true});
}
/* sit under the button (or above it near the bottom of the screen) and follow it when the page scrolls */
function cxPlace(){const p=$('cxPop'),at=cxAt;if(!at||!at.isConnected)return cxClose();const r=at.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return cxClose();
  const w=p.offsetWidth,h=p.offsetHeight;p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';p.style.top=(r.bottom+6+h>innerHeight-8?Math.max(8,r.top-h-6):r.bottom+6)+'px'}
function cxClose(){if(!cxIt)return;$('cxPop').classList.remove('on');if(cxAt)cxAt.setAttribute('aria-expanded','false');cxIt=null;cxAt=null}
$('cxPop').addEventListener('click',e=>{const b=e.target.closest('[data-cx]');if(!b||!cxIt)return;e.stopPropagation();const it=cxIt[+b.dataset.cx];
  if(it.sub){const at=cxAt;cxOpen(at,it.sub());return}const at=cxAt;cxClose();if(at&&at.isConnected)at.focus({preventScroll:true});it.act()});
document.addEventListener('pointerdown',e=>{if(cxIt&&!e.target.closest('#cxPop')&&e.target.closest('[aria-haspopup]')!==cxAt)cxClose()},true);
document.addEventListener('keydown',e=>{if(!cxIt)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();const at=cxAt;cxClose();if(at&&at.isConnected)at.focus({preventScroll:true});return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){const bs=[...$('cxPop').querySelectorAll('button:not([disabled])')],i=bs.indexOf(document.activeElement);e.preventDefault();
    const n=bs[(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length];if(n)n.focus()}},true);
addEventListener('resize',cxClose);document.addEventListener('scroll',e=>{if(cxIt&&!(e.target.closest&&e.target.closest('#cxPop')))cxPlace()},true);
const MORE=(attr,lbl)=>`<button class="gm-more" ${attr} aria-label="${lbl}" aria-haspopup="menu" aria-expanded="false">${DOTS_V}</button>`;

/* count numbers up when a view opens: small, quick, feels alive */
function countUp(root){root.querySelectorAll('[data-cnt]').forEach(el=>{const to=+el.dataset.cnt;if(!(to>1)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const t0=performance.now(),d=Math.min(900,300+to*12);
  const step=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(step)};el.textContent='0';requestAnimationFrame(step)})}

/* ================= Habits ================= */
function hpWeekDays(off){const t=new Date();t.setHours(12,0,0,0);const ws=+C().weekStart===0?0:1,s=new Date(t);s.setDate(t.getDate()-((t.getDay()-ws+7)%7)+off*7);
  return Array.from({length:7},(_,i)=>{const d=new Date(s);d.setDate(s.getDate()+i);return d})}
function hpCell(h,d){
  const k=dkey(d),t=today(),born=dkey(new Date(h.created||0));
  if(k>t)return `<span class="hg-c fut" aria-hidden="true"></span>`;
  if(k<born&&!(h.done||{})[k])return `<span class="hg-c pre" aria-hidden="true"></span>`;
  const due=hbDue(h,d),on=!!(h.done||{})[k];
  if(!due&&!on)return `<span class="hg-c rest" title="Rest day" aria-hidden="true"><i></i></span>`;
  const lbl=`${esc(h.name)}, ${d.toLocaleDateString(undefined,{weekday:'long'})}`;
  return `<button class="hg-c${on?' on':''}${k===t?' now':''}${!on&&k<t?' miss':''}" data-hgd="${h.id}|${k}" aria-pressed="${on}" aria-label="${lbl}">${CK}</button>`}
function hpStreak(h){const s=hbStats(h);return s.st>1?`<b>${s.st}</b> days`:s.st===1?'1 day':s.due||s.dt?'—':'Rest'}
function hpGrid(hs){
  const days=hpWeekDays(hpWeek),t=today();
  const head=`<div class="hg hg-head"><span></span>${days.map(d=>{const k=dkey(d);return `<span class="hg-d${k===t?' now':''}"><small>${d.toLocaleDateString(undefined,{weekday:'short'}).slice(0,1)}<i class="hg-rest">${d.toLocaleDateString(undefined,{weekday:'short'}).slice(1,3)}</i></small><b>${d.getDate()}</b></span>`}).join('')}<span class="hg-sh">Streak</span></div>`;
  const rows=hs.map((h,i)=>`<div class="hg hg-row" style="--i:${i}"><button class="hg-n" data-hbe="${h.id}"><span class="hg-e">${h.e?esc(h.e):''}</span>${esc(h.name)}</button>${days.map(d=>hpCell(h,d)).join('')}<span class="hg-s" data-hgs="${h.id}">${hpStreak(h)}</span></div>`).join('');
  return `<div class="hg-card">${head}${rows}</div>
    <div class="hg-foot"><span><i class="hg-lg on"></i>Kept</span><span><i class="hg-lg miss"></i>Missed</span><span><i class="hg-lg rest"></i>Rest day</span></div>`}
function hpWeekCount(hs){const days=hpWeekDays(hpWeek),t=today();let due=0,dn=0;
  hs.forEach(h=>days.forEach(d=>{const k=dkey(d);if(k>t||k<dkey(new Date(h.created||0)))return;if(hbDue(h,d)||(h.done||{})[k]){due++;if((h.done||{})[k])dn++}}));return {due,dn}}
function hpSunSvg(p,all,cls){const y=Math.round(96*(1-p))-26;
  return `<svg class="hs-svg${cls?' '+cls:''}" viewBox="0 0 420 250" aria-hidden="true"><defs><radialGradient id="hsG"><stop offset=".45" style="stop-color:var(--today);stop-opacity:.25"/><stop offset="1" style="stop-color:var(--today);stop-opacity:0"/></radialGradient><clipPath id="hsClip"><rect x="0" y="0" width="420" height="220"/></clipPath></defs>
    <path class="hs-arc" d="M30 220a180 180 0 0 1 360 0"/>
    <g clip-path="url(#hsClip)"><g class="hs-dg" style="--sy:${y}px"><circle class="hs-glow" cx="210" cy="178" r="100" fill="url(#hsG)"/><circle class="hs-disc" cx="210" cy="178" r="54"/></g></g>
    <path class="hs-hz" d="M20 220h380"/><g class="hs-rays${all?' on':''}"><path d="M210 48v-20M136 76l-14-14M284 76l14-14M92 128l-18-6M328 128l18-6"/></g></svg>`}
function hpSun(hs){
  const due=hs.filter(h=>{const s=hbStats(h);return s.due||s.dt}),dn=due.filter(h=>hbStats(h).dt),p=due.length?dn.length/due.length:0;
  const rest=hs.filter(h=>!due.includes(h)); // chips keep your order, so a ticked one stays where you tapped it
  const chip=(h,i)=>{const s=hbStats(h);return `<button class="hs-chip${s.dt?' on':''}" data-hst="${h.id}" aria-pressed="${s.dt}" style="--i:${i}"><span class="hs-k">${CK}</span><span class="hs-n">${h.e?esc(h.e)+' ':''}${esc(h.name)}</span><small>${s.st>1?`${s.st} days`:s.dt?'Done':'Today'}</small></button>`};
  return `<div class="hs"><div class="hs-l">${hpSunSvg(p,due.length&&p>=1)}<b class="hs-big"><span data-hsn>${dn.length}</span> of ${due.length}</b><span class="hs-cap" data-hscap>${!due.length?'A rest day. Enjoy it.':p>=1?'Every habit kept. The sun is up.':'Your sun rises with every habit you keep today.'}</span></div>
    <div class="hs-r">${due.map(chip).join('')}${rest.length?`<div class="hs-rest">Resting today: ${rest.map(h=>esc(h.name)).join(', ')}</div>`:''}</div></div>`}
function hpMenuHTML(){const v=hpView(),left=hbOpenToday().length;
  return `<div class="lh-wrap hp-mw"><button class="pm-btn" id="hpMore" type="button" aria-label="Habits options" aria-haspopup="menu" aria-expanded="${hpMenu}">${DOTS_V}</button>
    <div class="sp-pop lh-pop pm-pop${hpMenu?' on':''}" id="hpPop" role="menu"><span class="pm-lbl">View</span>${mItem('data-hpv="grid"','Week grid',v==='grid')}${mItem('data-hpv="sun"','Sunrise',v==='sun')}
    <span class="pm-sep"></span><button data-hbnew="" role="menuitem"><span class="lpm-i">${PLUS_S}</span>New habit</button>${hbAll().length?`<button data-hbord role="menuitem"><span class="lpm-i">${PEN_S}</span>Edit habits</button>`:''}${left?`<button data-ciopen role="menuitem"><span class="lpm-i">${RH_ICON}</span>Evening check-in</button>`:''}</div></div>`}
function drawRhythm(){
  const y=$('rhythmPg').scrollTop,hs=hbAll(),v=hpView(),anim=!$('rhIn').dataset.v||$('rhIn').dataset.v!==v||$('rhIn').dataset.fresh==='1';
  let head,body,hpMeta="";
  if(!hs.length){head=`<h1 class="hp-h mh-h">Habits</h1><span class="hp-sub mh-sum">Small things, every day</span>`; /* 0.335: same quiet line as the full page */ /* ③ 0.316: no tagline eyebrow, same as the full page */
    body=`<div class="ib-empty rh-empty">${hbSun(4,true)}<b>No habits yet</b><span>Small daily wins, one tap each. Your sun rises a little every day you show up.</span><button class="primary" data-hbnew="">New habit</button></div>`}
  else if(v==='grid'){const days=hpWeekDays(hpWeek),c=hpWeekCount(hs),f=d=>d.toLocaleDateString(undefined,{month:'short',day:'numeric'});
    hpMeta=`${f(days[0])} – ${f(days[6])} · <b>${c.dn} of ${c.due}</b> kept`;
    head=`<h1 class="hp-h mh-h">Habits</h1><span class="hp-sub mh-sum"><span class="hp-subwk">${hpWeek===0?'This week':hpWeek===-1?'Last week':`${-hpWeek} weeks ago`} · ${f(days[0])} – ${f(days[6])} · </span><b>${c.dn} of ${c.due}</b> kept${hpWeek===0?' so far':''}</span>`;
    body=hpTotals(hs,c)+hpGrid(hs)}
  else{const due=hs.filter(h=>{const s=hbStats(h);return s.due||s.dt});
    hpMeta=`${new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}${due.length?'':' · Rest day'}`; // the big number under the sun already counts
    head=`<h1 class="hp-h mh-h">Habits</h1><span class="hp-sub mh-sum"><span class="hp-subwk">${longDate()} · </span>${due.length?`<b>${due.filter(h=>hbStats(h).dt).length} of ${due.length}</b> done`:'Rest day'}</span>`;body=hpSun(hs)}
  /* the week sits between its arrows (0.288): the dates live with the buttons that change them; tap it to jump back to this week */
  const wkDays=v==='grid'?hpWeekDays(hpWeek):null,wf=d=>d.toLocaleDateString(undefined,{month:'short',day:'numeric'}),wkName=hpWeek===0?'This week':hpWeek===-1?'Last week':`${-hpWeek} weeks ago`;
  const dayNav=hs.length&&v!=='grid'?`<div class="hp-nav hp-wk hp-day"><span class="hp-wkl"><b>Today</b><small>${new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</small></span></div>`:''; // Sunrise: the day, styled like the week pill (0.290)
  const nav=hs.length&&v!=='grid'?dayNav:hs.length&&v==='grid'?`<div class="hp-nav hp-wk"><button class="pm-btn" data-hpw="-1" aria-label="Previous week">${ARR_L}</button><button class="hp-wkl" ${hpWeek===0?'disabled':'data-hpw0'} aria-label="${wkName}, ${wf(wkDays[0])} to ${wf(wkDays[6])}${hpWeek===0?'':'. Back to this week'}"><b>${wkName}</b><small>${wf(wkDays[0])} – ${wf(wkDays[6])}</small></button><button class="pm-btn" data-hpw="1" aria-label="Next week" ${hpWeek>=0?'disabled':''}>${ARR_R}</button></div>`:'';
  const html=`<div class="set-top ib-top"><button class="icon-btn" id="rhBack" aria-label="Back">${BACK_SVG}</button></div>
    ${hpMeta?`<div class="hp-meta">${hpMeta}</div>`:''}<div class="hp-head mh"><div class="hp-tt mh-t">${head}</div><div class="hp-acts mh-r">${nav}${hs.length?`<button class="mh-go hp-new" data-hbnew="">${PLUS_S}New habit</button>`:''}${hpMenuHTML()}</div></div><div class="hp-body${anim?' anim':''}">${body}</div>`;
  $('rhIn').dataset.v=v;$('rhIn').dataset.fresh='';$('rhIn').dataset.past=hpWeek?'1':'';
  if(!anim&&html===hpHtml)return; // nothing changed: leave the page (and its motion) alone
  hpHtml=html;$('rhIn').innerHTML=html;$('rhythmPg').scrollTop=y;
}
/* the week view's three totals (0.337): today, this week, best streak running */
function hpTotals(hs,c){let dn=0,due=0,best=0;hs.forEach(h=>{const x=hbStats(h);if(x.due||x.dt){due++;if(x.dt)dn++}best=Math.max(best,x.st||0)});
  const pc=c.due?Math.round(c.dn/c.due*100):0,cell=(l,v)=>`<div class="hp-tot"><span>${l}</span><b>${v}</b></div>`;
  return `<div class="hp-tots">${cell('Today',due?`${dn} of ${due}`:'Rest day')}${cell(hpWeek===0?'This week':'That week',`${pc}%`)}${cell('Best streak',`${best} ${best===1?'day':'days'}`)}</div>`}
const _hpOpen=openRhythm;openRhythm=function(){hpWeek=0;hpMenu=false;$('rhIn').dataset.fresh='1';_hpOpen()};
function hpRefreshSoon(){clearTimeout(hgT);hgT=setTimeout(()=>{if(!document.querySelector('.sheet.on'))render()},1100)}
function hpSetDay(id,k){
  const h=hbById(id);if(!h)return;const now=Date.now();if(now-(hpTapAt[id+k]||0)<350)return;hpTapAt[id+k]=now;
  if(k===today()){hbToggle(id)}else{h.done=h.done||{};const on=!h.done[k];if(on)h.done[k]=1;else delete h.done[k];haptic(on?[8,30,12]:6);try{sfx(on?'done':'undone')}catch(e){}save();
    const day=new Date(k+'T12:00').toLocaleDateString(undefined,{weekday:'long'});
    toast(`${h.name} · ${on?'kept':'cleared'} on ${day}`,()=>{const x=hbById(id);if(!x)return;x.done=x.done||{};if(on)delete x.done[k];else x.done[k]=1;save();render()})}
  const on=!!(h.done||{})[k];document.querySelectorAll(`[data-hgd="${id}|${k}"]`).forEach(b=>{b.classList.toggle('on',on);b.classList.toggle('miss',!on&&k<today());b.setAttribute('aria-pressed',on);b.classList.remove('pop');void b.offsetWidth;if(on)b.classList.add('pop')});
  const s=document.querySelector(`[data-hgs="${id}"]`);if(s)s.innerHTML=hpStreak(h);
  hpRefreshSoon();
}
function hpSunTick(id){
  hbToggle(id);const hs=hbAll(),due=hs.filter(h=>{const s=hbStats(h);return s.due||s.dt}),dn=due.filter(h=>hbStats(h).dt).length,p=due.length?dn/due.length:0,h=hbById(id),s=hbStats(h);
  const c=document.querySelector(`[data-hst="${id}"]`);if(c){c.classList.toggle('on',s.dt);c.setAttribute('aria-pressed',s.dt);c.querySelector('small').textContent=s.st>1?`${s.st} days`:s.dt?'Done':'Today'}
  const g=document.querySelector('#rhythmPg .hs-dg');if(g)g.style.setProperty('--sy',`${Math.round(96*(1-p))-26}px`);
  const r=document.querySelector('#rhythmPg .hs-rays');if(r)r.classList.toggle('on',due.length>0&&p>=1);
  const n=document.querySelector('#rhythmPg [data-hsn]');if(n)n.textContent=dn;
  const cap=document.querySelector('#rhythmPg [data-hscap]');if(cap)cap.textContent=p>=1?'Every habit kept. The sun is up.':'Your sun rises with every habit you keep today.';
  hpRefreshSoon();
}
$('rhythmPg').addEventListener('click',e=>{
  const pop=$('hpPop');if(hpMenu&&!e.target.closest('#hpPop,#hpMore')){hpMenu=false;if(pop)pop.classList.remove('on')}
  if(e.target.closest('#hpMore')){e.stopPropagation();hpMenu=!hpMenu;haptic(5);pop.classList.toggle('on',hpMenu);$('hpMore').setAttribute('aria-expanded',hpMenu);return}
  const v=e.target.closest('[data-hpv]');if(v){hpMenu=false;haptic(5);setCfg('hbView',v.dataset.hpv);return}
  if(e.target.closest('[data-hpw0]')){hpWeek=0;haptic(4);$('rhIn').dataset.fresh='1';drawRhythm();return}
  const w=e.target.closest('[data-hpw]');if(w&&!w.disabled){hpWeek=Math.min(0,hpWeek+(+w.dataset.hpw));haptic(4);$('rhIn').dataset.fresh='1';drawRhythm();return}
  const c=e.target.closest('[data-hgd]');if(c){const [id,k]=c.dataset.hgd.split('|');return hpSetDay(id,k)}
  const s=e.target.closest('[data-hst]');if(s)return hpSunTick(s.dataset.hst);
  if(e.target.closest('#hpPop [data-hbord]')){hpMenu=false;const p=$('hpPop');if(p)p.classList.remove('on');return openReorder()}
  if(e.target.closest('#hpPop [data-hbnew],#hpPop [data-ciopen]')){hpMenu=false}
});

/* a soft fade at the top or bottom of a list that scrolls inside itself, where more rows wait */
function vFade(el){const x=el.scrollTop,max=el.scrollHeight-el.clientHeight;el.classList.toggle('ft',x>4);el.classList.toggle('fb',x<max-4)}
/* drag a row by its handle (.ho-grip) to reorder a list; with the handle focused, the arrow keys move it too.
   The dragged row never moves in the page itself (that would drop the pointer): its neighbours step around it. */
function sortable(list,rowSel,idOf,onOrder){let d=null;const ids=()=>[...list.querySelectorAll(rowSel)].map(idOf);
  list.addEventListener('pointerdown',e=>{const g=e.target.closest('.ho-grip');if(!g)return;e.preventDefault();const row=g.closest(rowSel);
    d={row,pid:e.pointerId,off:e.clientY-row.getBoundingClientRect().top};row.classList.add('lifted');haptic(10)});
  addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.pid)return;const row=d.row,p=row.previousElementSibling,n=row.nextElementSibling,mid=el=>{const b=el.getBoundingClientRect();return b.top+b.height/2};
    if(p&&p.matches(rowSel)&&e.clientY<mid(p)){row.after(p);haptic(4)}else if(n&&n.matches(rowSel)&&e.clientY>mid(n)){row.before(n);haptic(4)}
    row.style.transform='';row.style.transform=`translateY(${e.clientY-d.off-row.getBoundingClientRect().top}px)`});
  const end=e=>{if(!d||(e&&e.pointerId!==d.pid))return;const row=d.row;d=null;row.style.transform='';row.classList.remove('lifted');onOrder(ids())};
  addEventListener('pointerup',end);addEventListener('pointercancel',end);
  list.addEventListener('keydown',e=>{const g=e.target.closest('.ho-grip');if(!g||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;e.preventDefault();
    const row=g.closest(rowSel),sib=e.key==='ArrowUp'?row.previousElementSibling:row.nextElementSibling;if(!sib||!sib.matches(rowSel))return;
    if(e.key==='ArrowUp')sib.before(row);else sib.after(row);haptic(4);onOrder(ids(),idOf(row))});
}

/* ---------- edit milestones: a calm popup in the middle of the screen ---------- */
var GRIP='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>';
/* ---------- edit habits: a calm popup like the milestone editor. Add, rename, drag to reorder, delete; ✎ opens a habit's full settings ---------- */
let hbeOn=false;
document.body.insertAdjacentHTML('beforeend',`<div class="dlg gme" id="hbEd" role="dialog" aria-modal="true" aria-labelledby="hbeT"><div class="dlg-in gme-in">
  <div class="gme-h"><h3 id="hbeT">Habits</h3><button class="icon-btn gme-x0" id="hbeClose" aria-label="Close">${X}</button></div>
  <p class="gme-tip">Drag to reorder: the first ones show on Home. Click a name to rename it.</p><div class="gme-list" id="hbeList"></div>
  <div class="gme-add" id="hbeAddW"><span class="gm-plus">${PLUS_S}</span><input id="hbeAdd" placeholder="New habit, e.g. Read 10 pages" maxlength="40" autocomplete="off" enterkeyhint="done" aria-label="New habit"><button class="gme-addb" id="hbeAddB" type="button">Add</button></div>
  <button class="primary" id="hbeDone">Save</button></div></div>`);
function openReorder(){if(!habitsOn())return;hbeOn=true;drawHbEdit();$('hbEd').classList.add('on');haptic(5);setTimeout(()=>{if(hbeOn&&!hbAll().length)$('hbeAdd').focus()},60)}
function closeHbEdit(){if(!hbeOn)return;const a=document.activeElement;if(a&&a.closest&&a.closest('#hbEd'))a.blur();hbeOn=false;$('hbEd').classList.remove('on');render()}
function drawHbEdit(focus){const hs=hbAll();
  $('hbeList').innerHTML=hs.map((h,i)=>`<div class="gme-r" data-hoid="${h.id}"><button class="ho-grip" type="button" aria-label="Move ${esc(h.name)}, number ${i+1} of ${hs.length}. Arrow keys move it.">${GRIP}</button>
    <span class="gme-i hbe-e">${h.e?esc(h.e):i+1}</span><input class="gme-n" data-hren="${h.id}" value="${esc(h.name)}" maxlength="40" autocomplete="off" enterkeyhint="done" aria-label="Habit ${i+1} name">
    <button class="gme-days" data-hopen="${h.id}" aria-label="All settings for ${esc(h.name)}">${daysLabel(h.days)}${PEN_S}</button><button class="gme-del" data-hdel="${h.id}" aria-label="Delete ${esc(h.name)}">${BIN_S}</button></div>`).join('')||'<p class="gme-none">No habits yet. Add the first one below.</p>';
  $('hbeAddW').style.display=hs.length>=HB_MAX?'none':'';
  if(focus!=null){const b=$('hbeList').querySelector(`[data-hoid="${focus}"] .ho-grip`);if(b)b.focus()}}
/* the visible habits take the new order; hidden ones (in archived spaces) keep their places */
function hoApply(ids){const cur=hbAll().map(h=>String(h.id));if(ids.join()===cur.join())return;
  const slots=[];S.habits.forEach((h,i)=>{if(cur.includes(String(h.id)))slots.push(i)});
  const moved=ids.map(id=>hbById(id)).filter(Boolean),out=S.habits.slice();slots.forEach((s,i)=>out[s]=moved[i]);S.habits=out;save();render()}
sortable($('hbeList'),'.gme-r',r=>r.dataset.hoid,(ids,focus)=>{hoApply(ids);drawHbEdit(focus)});
function hbeAddNow(){const i=$('hbeAdd'),v=i.value.trim();if(!v){i.focus();return}if(hbAll().length>=HB_MAX){toast(`Up to ${HB_MAX} habits. Fewer, kept daily, beat many.`);return}
  const sp=inSpaceMode()&&spaceOf(S.space)?S.space:null; // no space unless you add it inside one
  S.habits=S.habits||[];S.habits.push({id:'h'+newId(),name:v,e:hbIcon(v),space:sp,days:[0,1,2,3,4,5,6],done:{},created:Date.now()});save();try{sfx('add')}catch(err){}haptic(8);render();drawHbEdit();i.value='';i.focus();const l=$('hbeList');l.scrollTop=l.scrollHeight}
$('hbEd').addEventListener('click',e=>{
  if(e.target===$('hbEd')||e.target.closest('#hbeDone,#hbeClose'))return closeHbEdit();
  if(e.target.closest('#hbeAddB'))return hbeAddNow();
  const o=e.target.closest('[data-hopen]');if(o){e.stopPropagation();const id=o.dataset.hopen;closeHbEdit();return openHabit(id)}
  const d=e.target.closest('[data-hdel]');if(d){e.stopPropagation();const h=hbById(d.dataset.hdel);if(!h)return;
    confirmAsk({title:`Delete ${h.name}?`,text:'Its streak history goes too.',yes:'Yes, delete',no:'No',onYes:()=>{commit(()=>{S.habits=S.habits.filter(x=>x!==h)},`${h.name} deleted`);drawHbEdit()}})}
},true);
$('hbEd').addEventListener('change',e=>{const id=e.target.dataset.hren;if(!id)return;const h=hbById(id),v=e.target.value.trim();if(!h)return;if(v&&v!==h.name){h.name=v;save();render()}else e.target.value=h.name});
$('hbEd').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('.gme-n')){e.preventDefault();e.target.blur();return}
  if(e.key==='Enter'&&e.target.id==='hbeAdd'){e.preventDefault();return hbeAddNow()}
  if(e.key==='Escape'){if($('dlg').classList.contains('on'))return;e.preventDefault();e.stopPropagation();if(e.target.id==='hbeAdd'&&e.target.value){e.target.value='';return}closeHbEdit()}
});
onRender('habit-editor',function(d){if(hbeOn){const a=document.activeElement;if(!(a&&a.closest&&a.closest('#hbEd')&&a.matches('input')))drawHbEdit()}});

/* Escape on the Habits page: closes the ⋯ menu first, then the check-in, then the page, wherever focus is */
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||!(rhOn||ciOn))return;
  if(hbeOn){if($('dlg').classList.contains('on'))return;e.stopPropagation();return closeHbEdit()}
  if(document.querySelector('.sheet.on')||$('dlg').classList.contains('on')||(typeof srchOpen!=='undefined'&&srchOpen))return;
  e.stopPropagation();
  if(rhOn&&hpMenu){hpMenu=false;const p=$('hpPop');if(p)p.classList.remove('on');const b=$('hpMore');if(b){b.setAttribute('aria-expanded','false');b.focus()}return}
  if(ciOn)return closeCheckin();
  closeRhythm();
});

/* ================= Home habits widget: One at a time · Big tiles · Tap pills ================= */
/* Default: One at a time on phones, Big tiles on computers. Settings → Modes → Habits → Widget style.
   Tiles and pills show up to HW_MAX habits in your order; a ticked one stays in place (in coral) and the rest fold into "+N more". */
const HW_MAX=6;
function hwStyle(){const v=C().hwStyle;if(v==='one'||v==='tiles'||v==='pills')return v;return matchMedia('(min-width:1100px)').matches?'tiles':'rows'} // 0.340: phones default to a row of ticks inside the Also today card
/* the last 7 days as tiny dots under a tile (computers only): kept = soft coral, missed = faint, rest day = tiny, today ringed.
   Today's dot follows the tile's tick right away (CSS), the rest catch up on the next redraw */
function hwWeek(h){const done=h.done||{},born=dkey(new Date(h.created||0));
  return `<span class="hw-wk" aria-hidden="true">${[6,5,4,3,2,1,0].map(i=>{const d=hbDays(i),k=dkey(d),on=!!done[k];
    return i===0?'<i class="t"></i>':`<i class="${on?'k':k<born?'':!hbDue(h,d)?'r':''}"></i>`}).join('')}</span>`}
function hbWidget(){
  if(!habitsOn()||!C().wHabits)return '';const hs=hbAll();if(!hs.length)return '';
  const due=hs.filter(h=>{const s=hbStats(h);return s.due||s.dt}),dn=due.filter(h=>hbStats(h).dt),open=due.filter(h=>!hbStats(h).dt),st=hwStyle();
  const head=`<button class="hw-head" data-hbopen><b>Habits</b><span>${due.length?`<em>${dn.length}</em> of ${due.length} today`:'Rest day'}</span>${CHEV}</button>`;
  /* 0.347 rows (phone default): a ring and the name; tap the ring to tick */
  if(st==='rows'){const list=due.slice(0,4),more=due.length-list.length;if(!list.length)return '';
    return `<div class="hw hw-rows">${list.map(h=>{const s=hbStats(h);return `<div class="hw-rw"><button class="hw-ck${s.dt?' on':''}" data-hbt="${h.id}" aria-pressed="${s.dt}" aria-label="${esc(h.name)}"><i></i></button><button class="hw-nm" data-hbopen>${h.e?esc(h.e)+' ':''}${esc(h.name)}</button></div>`}).join('')}${more?`<button class="hw-more" data-hbopen>+${more} more</button>`:''}</div>`}
  /* 0.340 ticks: one row in the Also today card, a tick per habit due today (its emoji or first letter until done) */
  if(st==='ticks'){const ck2='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',list=due.slice(0,4),more=due.length-list.length;
    return `<div class="hw hw-ticks"><button class="hw-tx2" data-hbopen><b>Habits</b><small>${due.length?`${dn.length} of ${due.length} · tap to tick`:'Rest day · nothing due'}</small></button>
      <span class="hw-tks">${list.map(h=>{const s=hbStats(h);return `<button class="hw-tk${s.dt?' on':''}" data-hbt="${h.id}" aria-pressed="${s.dt}" aria-label="${esc(h.name)}" title="${esc(h.name)}"><span class="hw-tl">${h.e?esc(h.e):esc((h.name[0]||'').toUpperCase())}</span>${ck2}</button>`}).join('')}${more?`<button class="hw-tkm" data-hbopen aria-label="${more} more habits">+${more}</button>`:''}</span></div>`}
  if(st==='one'){const nx=open[0],C2=2*Math.PI*31,p=due.length?dn.length/due.length:1;
    return `<div class="hw hw-one"><button class="hw-ring" data-hbopen aria-label="Open habits"><svg viewBox="0 0 76 76" aria-hidden="true"><circle class="hw-r0" cx="38" cy="38" r="31"/><circle class="hw-r1" cx="38" cy="38" r="31" style="stroke-dasharray:${(C2*p).toFixed(1)} ${C2.toFixed(1)}"/></svg><b>${dn.length}/${due.length}</b></button>
      <button class="hw-tx" data-hbopen>${nx?`<small>Next habit</small><b>${nx.e?esc(nx.e)+' ':''}${esc(nx.name)}</b><span>${(st=>st>1?`<em class="hw-st">${st} days in a row</em>${open.length>1?` · +${open.length-1} more`:''}`:open.length>1?`+${open.length-1} more today`:'Last one today')(hbStats(nx).st)}</span>`:`<small>Habits</small><b>${due.length?'All done today':'Rest day'}</b><span>${due.length?'Nice. See you tomorrow.':'Nothing due today'}</span>`}</button>
      ${nx?`<button class="hw-done" data-hbt="${nx.id}" aria-pressed="false">Done</button>`:''}</div>`}
  const ck='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const list=due.slice(0,HW_MAX),more=due.length-list.length;
  const mr=more?`<button class="hw-more" data-hbopen>+${more} more</button>`:'';
  if(st==='pills')return `<div class="hw hw-pills">${head}<div class="hw-pl">${list.map(h=>{const s=hbStats(h);return `<button class="hw-pill${s.dt?' on':''}" data-hbt="${h.id}" aria-pressed="${s.dt}"><span class="hw-k">${ck}</span>${h.e?esc(h.e)+' ':''}${esc(h.name)}</button>`}).join('')}${mr}</div></div>`;
  return `<div class="hw hw-tiles">${head}<div class="hw-tl">${list.map(h=>{const s=hbStats(h);return `<button class="hw-tile${s.dt?' on':''}" data-hbt="${h.id}" aria-pressed="${s.dt}"><span class="hw-k">${ck}</span><span class="hw-tt"><b>${h.e?esc(h.e)+' ':''}${esc(h.name)}</b><small>${s.st>1?`${s.st} days`:s.dt?'Done':'Today'}</small>${hwWeek(h)}</span></button>`}).join('')}</div>${mr}</div>`;
}

/* Escape closes the page on top, wherever focus is. Clicking an empty spot moves focus off a page, so its own
   Escape handler never hears the key. Runs first (capture) but only steps in then; pages and popups that already
   listen app-wide (Habits, Goals, their popups, menus, dialogs, Settings) are left to their own handlers. */
const ESC_PAGES={nbEd:()=>closeNote(),inboxPg:()=>closeInbox()};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.defaultPrevented||cxIt)return;
  if($('dlg').classList.contains('on')||document.querySelector('.sheet.on')||(typeof srchOpen!=='undefined'&&srchOpen)||$('focus').classList.contains('on'))return;
  const z=el=>parseInt(getComputedStyle(el).zIndex,10)||0;
  const top=[...document.querySelectorAll('.inbox-pg.on,.mo-pg.on,.dlg.on,#settings.on')]
    .sort((a,b)=>z(a)-z(b)||(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1)).pop();
  if(!top||!ESC_PAGES[top.id]||top.contains(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();ESC_PAGES[top.id]();
},true);


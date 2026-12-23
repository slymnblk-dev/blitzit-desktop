/* ---------- 0.347: the decluttered phone screens (Add task, Task details, mode pages, Focus, Settings shortcuts) ---------- */
const dcPhone=()=>matchMedia('(max-width:600px)').matches;

/* Add task: three chips (when, where, time). Tap one to change it. */
$('adCard').insertAdjacentHTML('beforebegin','<div class="ad-chips" id="adChips"></div>');
$('saveBtn').insertAdjacentHTML('afterend','<p class="ak-hold" id="akHold" hidden>Hold + to add a note or a list</p>');
function dcPick(k){const s=$('addSheet');if(k)s.dataset.pick=k;else delete s.dataset.pick;s.classList.toggle('ad-open',k==='where');
  $('adChips').querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.chip===k)))}
function dcChips(){
  if(!draft)return;const l=listOf(draft.list),sp=l&&spaceOf(l.space),multi=l&&S.lists.filter(x=>x.space===l.space).length>1,cur=$('addSheet').dataset.pick;
  const where=!l||!l.name?'Pick a list':sp&&!inSpaceMode()?sp.name+(multi?` › ${l.name}`:''):l.name;
  const c=(k,label)=>`<button type="button" data-chip="${k}" aria-expanded="${cur===k}">${esc(label)}</button>`;
  $('adChips').innerHTML=c('when',STAGES[idx(draft.stage)].name)+c('where',where)+c('est',fmt(draft.est));
}
const _dcDrawAdd=drawAdd;drawAdd=function(){const r=_dcDrawAdd.apply(this,arguments);dcChips();return r};
$('adChips').addEventListener('click',e=>{const b=e.target.closest('[data-chip]');if(!b)return;haptic(4);dcPick($('addSheet').dataset.pick===b.dataset.chip?null:b.dataset.chip)});
['optStage','optEst','optList'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target.closest('.opt'))dcPick(null)}));
const _dcOpen=$('addBtn').onclick;
$('addBtn').onclick=e=>{dcPick(null);_dcOpen(e);
  const tip=dcPhone()&&!S.cfg.holdTip&&addKind==='task'&&addKinds().length>1;$('akHold').hidden=!tip;
  if(tip){S.cfg.holdTip=1;S.cfgU=Date.now();save()}};

/* Task details: "Repeat and more" lives in ··· */
$('dMoreOpts').addEventListener('click',()=>{if(!cur)return;dtMore=cur.id;$('dMenu').classList.remove('on');haptic(4);drawDetail()});

/* mode pages: the one + adds things */
document.addEventListener('click',e=>{if(!dcPhone()||!e.target.closest('#tbAdd'))return;
  const n=$('ibNew')||$('ibNewN');
  if(ibOn&&n){e.preventDefault();e.stopImmediatePropagation();document.body.classList.add('ib-capopen');n.focus();return}
  const m=mtOn&&document.querySelector('#metricsPg [data-mtnewmenu]');if(m){e.preventDefault();e.stopImmediatePropagation();setTimeout(()=>m.click(),0)}},true);
document.addEventListener('focusout',e=>{if(e.target.id==='ibNew'||e.target.id==='ibNewN')setTimeout(()=>{const n=$('ibNew')||$('ibNewN');if(!n||(document.activeElement!==n&&!n.value.trim()))document.body.classList.remove('ib-capopen')},200)});

/* swipes: past habit weeks, and "skip this task" on the Focus timer */
(()=>{let x0=null,y0=0,at=null;
  document.addEventListener('touchstart',e=>{const t=e.target.closest('#rhIn .hg-card, #fTime');x0=null;if(!t||e.touches.length>1||!dcPhone())return;at=t;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  document.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
    if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5)return;
    if(at.id==='fTime'){if(dx<0)$('fSkip').click();return}
    const next=Math.min(0,hpWeek+(dx>0?-1:1));if(next!==hpWeek){hpWeek=next;haptic(4);$('rhIn').dataset.fresh='1';drawRhythm()}},{passive:true})})();

/* Focus: the steps button reads "Steps" */
const _dcSteps=drawSteps;drawSteps=function(){const r=_dcSteps.apply(this,arguments);if(dcPhone()){const s=fsBox()&&fsBox().querySelector('button.fs-add span');if(s)s.textContent='Steps'}return r};

/* Settings on phones: what left the top bar and Home lives here */
const _dcMain=settingsMain;
settingsMain=function(){
  const h=_dcMain.apply(this,arguments);if(matchMedia('(min-width:1100px)').matches)return h;
  const row=(k,label,svg)=>`<button class="cat dc-q" data-qk="${k}"><span class="cat-ic" aria-hidden="true">${svg}</span><span class="cat-t">${esc(label)}</span>${CHEV}</button>`;
  const line=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const items=(srchOn()?row('search','Search',line('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>')):'')+tbHidden().map(([k,l,ic])=>row('mode:'+k,l,TB_I[k]||ic)).join('')+row('theme',modeNow()==='dark'?'Switch to light mode':'Switch to dark mode',line(SET_IC.appearance))
    +row('space','New space',line('<path d="M12 5v14M5 12h14"/>'))+(demoShown()?row('demo','Clear example tasks',line('<path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3"/>')):'');
  const i=h.indexOf('<h3 class="cat-cap">');return h.slice(0,i)+`<div class="cats dc-quick">${items}</div>`+h.slice(i)};
$('setIn').addEventListener('click',e=>{const b=e.target.closest('[data-qk]');if(!b)return;e.stopPropagation();haptic(5);const k=b.dataset.qk;
  if(k==='theme'){setCfg('theme',modeNow()==='dark'?'light':'dark');ttPaint();themeMeta();return drawSettings()}
  closeSettings();
  setTimeout(()=>{if(k==='search')openSearch();else if(k==='space')openSpaceSheet(null);else if(k==='demo')sfOpen();else tbGo(k.slice(5))},260)},true);

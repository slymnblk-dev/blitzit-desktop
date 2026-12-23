/* ---------- 0.350: every screen matches the approved "calm" mockups (phone and computer) ---------- */
const cmDesk=()=>matchMedia('(min-width:1100px)').matches;
const svgL=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

/* Board style: Minimal (default) or Bold (the earlier board, unchanged) */
function cmBoardApply(){document.body.classList.toggle('board-min',S.cfg.boardStyle!=='bold')}
onRender('calm',function(){cmBoardApply();cmHome();cmList();cmHint()});
/* renderDesk can redraw computer Home without a full render (opening a mode page, the funnel): keep it calm there too */
const _cmDesk=hkBelow('renderDesk','calm',renderDesk__core);hkLayer('renderDesk','calm',function(){_cmDesk.apply(this,arguments);try{cmHome()}catch(err){console.error(err)}});
{const L=hkL('render');L.splice(L.findIndex(l=>l.name==='page-motion'),0,L.pop())} // page-motion stays last, or phones skip this while a page slides

/* list view on phones: big list name, then the count */
function cmList(){
  let h=$('cmListHead');
  if(!h){$('spaceView').insertAdjacentHTML('afterbegin','<div id="cmListHead" class="cm-lh"><h1></h1><p></p></div>');h=$('cmListHead')}
  if(!S.space)return;
  const l=S.list!=='all'&&listOf(S.list),sp=spaceOf(S.space),name=l&&l.name&&(!sp||S.lists.filter(x=>x.space===l.space).length>1)?l.name:sp?sp.name:'All tasks';
  const q=visible().filter(t=>t.stage===S.stage),m=q.reduce((a,t)=>a+t.est,0);
  h.firstChild.textContent=name;h.lastChild.textContent=q.length?`${q.length} ${q.length===1?'task':'tasks'}${S.stage==='done'?'':' · '+fmt(m)}`:'No tasks';
}

/* 0.351: no Start button on the phone's Minimal board; swipe a Today task right to focus on it */
function cmSwipeFocus(){return !cmDesk()&&S.cfg.boardStyle!=='bold'}
function cmSwipeStart(id){
  let q=visible().filter(t=>t.stage==='today');q=inSpaceMode()?priSorted(q):bySpaceOrder(q);
  const i=q.findIndex(t=>t.id===id);if(i<0)return;
  if(!S.cfg.swipedFocus){S.cfg.swipedFocus=true;save();cmHint()}
  startBlitz([q[i],...q.slice(i+1),...q.slice(0,i)]); // the swiped one first, the rest of Today follows
}
function cmHint(){
  let h=$('cmHint');
  if(!h){$('list').insertAdjacentHTML('afterend','<p id="cmHint" class="cm-hint" hidden>Swipe right to focus</p>');h=$('cmHint')}
  h.hidden=!(S.space&&S.stage==='today'&&cmSwipeFocus()&&!S.cfg.swipedFocus&&visible().some(t=>t.stage==='today'));
}

/* computer Home: the day as the title */
function cmHome(){
  const hd=document.querySelector('#dHome .cm-hd');if(!hd)return;
  const t=S.tasks.filter(x=>shown(x)&&x.stage==='today');
  hd.querySelector('h1').textContent=new Date().toLocaleDateString(undefined,{weekday:'long'});
  const p=hd.querySelector('p');if(p&&t.length)p.textContent=`${t.length} ${t.length===1?'task':'tasks'} · ${fmt(t.reduce((a,x)=>a+x.est,0))}`;
  const go=document.querySelector('#dHome .cm-go');
  if(go&&!go.querySelector('.td-sun')){go.setAttribute('aria-label','Win the day');go.title='Win the day';go.innerHTML=`<span class="cm-gl">Win the day</span>${sunIcon('td-sun')}`}
  document.querySelectorAll('#dHome .hm-sp small').forEach(s=>{const m=s.textContent.match(/^(\d+) today/);if(m)s.textContent=m[1]});
}

/* ---------- Settings: one plain list; "Tasks and stages" and "Lists and spaces" ---------- */
settingsMain=function(){
  const row=(attr,label,right=CHEV)=>`<button class="cm-row" ${attr}><span>${label}</span><span class="cm-end">${right}</span></button>`;
  const pg=(id,label)=>row(`data-page="${id}"`,label);
  const modes=cmDesk()?'':tbHidden().map(([k,l])=>`<button class="cm-chip" data-qk="mode:${k}">${esc(l)}</button>`).join('');
  return `<div class="set-top"><button class="icon-btn" id="setBack" aria-label="Close settings">${BACK_SVG}</button></div>
  <h1>Settings</h1>${modes?`<div class="cm-chips">${modes}</div>`:''}
  <div class="cm-rows">${cmDesk()?row('id="youOpen"','Your profile'):(srchOn()?row('data-qk="search"','Search'):'')}
  ${pg('modes','Modes')}${pg('appearance','Appearance')}${pg('tasks','Tasks and stages')}${pg('focus','Focus')}${pg('lists','Lists and spaces')}${HAS_KEYS()?pg('shortcuts','Keyboard shortcuts'):''}${pg('data','Data and backup')}</div>
  ${demoShown()?'<button class="cm-link" data-qk="demo">Clear example tasks</button>':''}`;
};
const _cmPage=settingsPage;
settingsPage=function(id){
  if(String(id).startsWith('md-'))return cmModePage(id.slice(3));
  let h=_cmPage.apply(this,arguments);const c=C();
  if(id==='modes'){const at=h.indexOf('<p class="sub-p">');return h.slice(0,at)+cmModesList(h.slice(at))}
  if(id==='appearance'){
    const bold=c.boardStyle==='bold';
    h=h.replace('<div class="md-list set-cards">',`<div class="set-sec cm-board">${row('Board style',`<div class="segc">${sOpt('boardStyle','minimal','Minimal').replace('class="',bold?'class="':'class="on ')}${sOpt('boardStyle','bold','Bold')}</div>`)}</div><div class="md-list set-cards">`);
  }
  const link=(attr,label)=>`<div class="cm-rows"><button class="cm-row" ${attr}><span>${label}</span><span class="cm-end">${CHEV}</span></button></div>`;
  if(id==='tasks')h=h.replace('<div class="set-sec">',link('data-page="stages"','Stage names and colours')+'<div class="set-sec">');
  if(id==='lists')h+=link('data-qk="space"','New space');
  if(id==='data')h+=link('id="replayIntro"','Quick tour');
  return h;
};

/* ---------- 0.351: Modes is one plain list; a mode's options are one tap away ---------- */
const CM_MD={inbox:'Inbox',habits:'Habits',mx:'KPIs & OKRs',journal:'Journal',vision:'Vision board',funnel:'Funnel'};
Object.entries(CM_MD).forEach(([k,n])=>PAGES.push({id:'md-'+k,name:n,hidden:true}));
/* widget styles are gone: Home always uses the default look */
if(S.cfg.hwStyle&&S.cfg.hwStyle!=='auto'||S.cfg.mxHw&&S.cfg.mxHw!=='auto'){S.cfg.hwStyle=S.cfg.mxHw='auto';save()}
function cmModeCards(html){const t=document.createElement('template');t.innerHTML=html;return t.content}
function cmModeBody(card){
  const b=card&&card.querySelector('.md-body');if(!b)return null;
  b.querySelectorAll('[data-k="hwStyle"],[data-k="mxHw"]').forEach(x=>{const r=x.closest('.set-row,.row')||x.closest('.segc').parentElement;r.remove()});
  const rowOf=sel=>{let x=b.querySelector(sel);while(x&&x.parentElement!==b)x=x.parentElement;return x};
  const home=rowOf('[data-tg="wHabits"],[data-tg="wMx"]');
  if(home){const w=document.createTreeWalker(home,4);let n;while((n=w.nextNode()))if(n.nodeValue.trim()==='On Home')n.nodeValue='Show on Home'}
  const ci=rowOf('[data-tg="homeCi"]'),view=rowOf('[data-k="hbView"]');
  if(home&&ci&&view){b.insertBefore(home,view);b.insertBefore(ci,view)}
  return b;
}
function cmModesList(html){
  const src=cmModeCards(html);
  const rows=Object.keys(CM_MD).map(k=>{const c=src.querySelector(`.md-card[data-md="${k}"]`);if(!c)return '';
    const sw=c.querySelector('.md-head [data-tg]'),on=c.classList.contains('on'),b=cmModeBody(c);
    const beta=BETA_MD.includes(k)?'<small class="cm-beta">Beta</small>':'',name=`${esc(CM_MD[k])}${beta}`;
    return `<div class="md-card cm-md${on?' on':''}" data-md="${k}"><div class="md-head">${on&&b&&b.children.length?`<button class="md-t" data-page="md-${k}">${name}${CHEV}</button>`:`<span class="md-t">${name}</span>`}${sw?sw.outerHTML:''}</div></div>`}).join('');
  return `<div class="cm-modes">${rows}</div><p class="cm-note">Turning a mode off keeps your data.</p>`;
}
function cmModePage(k){
  const src=cmModeCards(modesPage()),b=cmModeBody(src.querySelector(`.md-card[data-md="${k}"]`));
  const ev=k==='habits'&&[...src.querySelectorAll('.md-plain')].find(x=>x.querySelector('[data-k="hbCiAt"]'));
  return `<div class="set-top"><button class="icon-btn" id="subBack" aria-label="Back">${BACK_SVG}</button></div><h1 class="sub-h">${esc(CM_MD[k])}</h1>
  <div class="cm-mdopts">${b?b.innerHTML:''}${ev?ev.innerHTML:''}</div>`;
}
let cmFromMd=false;
$('setIn').addEventListener('click',e=>{
  const pg=e.target.closest('[data-page="habits"]');if(pg)cmFromMd=setView==='md-habits';
  if(!e.target.closest('#subBack'))return;
  const to=String(setView).startsWith('md-')?'modes':setView==='habits'&&cmFromMd?'md-habits':null;
  if(to){e.preventDefault();e.stopImmediatePropagation();setView=to;haptic(5);drawSettings();$('settings').scrollTop=0}
},true);

/* ---------- Profile ---------- */
let cmGoalOpen=false;
function cmProfile(){
  const el=$('setIn');if(setView!=='you'||youTab!=='profile')return;
  const head=el.querySelector('.you-head');if(!head)return;
  const wk=Array.from({length:7},(_,i)=>+((S.focusLog||{})[dkey(Date.now()-i*DAY)])||0).reduce((a,b)=>a+b,0),st=streak();
  head.insertAdjacentHTML('beforeend',`<p class="cm-sum">${st} day streak · ${wk>=60?fmt(Math.round(wk/60)):'0m'} this week</p>`);
  const goal=el.querySelector('[data-goal]'),sec=goal&&goal.closest('.set-sec');
  if(sec){const g=goalMin();sec.classList.add('cm-goal');sec.classList.toggle('open',cmGoalOpen);
    sec.insertAdjacentHTML('afterbegin',`<button class="cm-row" data-cmgoal aria-expanded="${cmGoalOpen}"><span>Daily focus goal</span><span class="cm-end">${g?fmt(g):'Off'}${CHEV}</span></button>`)}
  const rows=el.querySelectorAll('.you-rows');const last=rows[rows.length-1];
  if(last)last.insertAdjacentHTML('beforeend',`<button class="you-row" id="youSet2"><span class="you-rt"><b>Settings</b></span>${CHEV}</button>`);
}
const _cmDraw=drawSettings;
drawSettings=function(){const r=_cmDraw.apply(this,arguments);const el=$('setIn');el.dataset.view=setView==='you'?'you-'+youTab:setView;cmProfile();return r};
$('setIn').addEventListener('click',e=>{
  if(e.target.closest('[data-cmgoal]')){e.stopPropagation();cmGoalOpen=!cmGoalOpen;haptic(4);return drawSettings()}
  if(e.target.closest('#youSet2')){e.stopPropagation();setView='main';haptic(4);return drawSettings()}
},true);

/* ---------- List picker: the name alone, counts alone ---------- */
function cmPicks(){
  const h=$('listsTitle');if(h){const t=h.textContent.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u,'');if(t!==h.textContent)h.textContent=t}
  document.querySelectorAll('#picks .pick .n').forEach(n=>{if(/ open$/.test(n.textContent))n.textContent=n.textContent.replace(/ open$/,'')});
}
new MutationObserver(cmPicks).observe($('listSheet'),{subtree:true,childList:true,characterData:true});

/* Lists in Settings: a list shows its count alone, adding reads "+ New list" (the full words stay for screen readers) */
function cmSetLists(){const el=$('setIn');
  el.querySelectorAll('.lg .pick .n').forEach(n=>{const m=n.textContent.match(/^(\d+) tasks?$/);if(m)n.textContent=m[1]});
  el.querySelectorAll('.lg-new').forEach(b=>{if(b.textContent!=='+ New list'){b.setAttribute('aria-label',b.textContent.trim());b.textContent='+ New list'}})}
new MutationObserver(cmSetLists).observe($('setIn'),{subtree:true,childList:true});

/* ---------- Journal: one question; the other one and the calendar sit under "Past entries" ---------- */
let cmPast=false;
const _cmJr=drawJournal;
drawJournal=function(){const r=_cmJr.apply(this,arguments);const el=$('jrIn');
  el.querySelectorAll('.jr-card .jr-q span').forEach(q=>q.textContent=q.textContent.replace(/^(Morning|Evening) · /,''));
  el.classList.toggle('cm-one',!!el.querySelector('.jr-card.now')&&!cmPast);
  const g=el.querySelector('.jr-gridx,.jr-col');if(g){el.classList.toggle('cm-past',cmPast);
    g.insertAdjacentHTML('afterend',`<button class="cm-link" data-cmpast aria-expanded="${cmPast}">${cmPast?'Hide past entries':'Past entries'}</button>`)}
  return r};
$('jrIn').addEventListener('click',e=>{if(!e.target.closest('[data-cmpast]'))return;cmPast=!cmPast;haptic(4);drawJournal()});
const _cmJrOpen=openJournal;openJournal=function(){cmPast=false;return _cmJrOpen.apply(this,arguments)};

/* ---------- Funnel setup: names only ---------- */
const _cmFn=drawFunnel;
drawFunnel=function(){const r=_cmFn.apply(this,arguments);const el=$('fnIn');
  if(el.querySelector('.fn-setup')){const s=el.querySelector('.pg-sum');if(s)s.textContent='Pick a starting shape';
    el.querySelectorAll('.fn-tpl b').forEach(b=>b.textContent=b.textContent.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u,''))}
  el.classList.toggle('cm-setup',!!el.querySelector('.fn-setup'));return r};

/* ---------- Vision and Habits: the quieter tools sit under ··· ---------- */
let cmVbMore=false,cmHabitWeeks=false;
const _cmVb=drawVision;
drawVision=function(){const r=_cmVb.apply(this,arguments);
  const t=$('vbIn').querySelector('.vb-tools');
  if(t)t.insertAdjacentHTML('afterbegin',`<button class="vb-tb cm-more" data-cmmore aria-expanded="${cmVbMore}" aria-label="More: morning look">···</button>`);
  $('vbIn').classList.toggle('cm-open',cmVbMore);return r};
$('visionPg').addEventListener('click',e=>{if(!e.target.closest('[data-cmmore]'))return;e.stopPropagation();cmVbMore=!cmVbMore;haptic(4);drawVision()},true);
const _cmVbOpen=openVision;openVision=function(){cmVbMore=false;return _cmVbOpen.apply(this,arguments)};
const _cmRh=drawRhythm;
drawRhythm=function(){const r=_cmRh.apply(this,arguments);const el=$('rhIn');
  const sub=el.querySelector('.hp-sub');
  if(sub&&!hpWeek&&S.habits.length){const due=S.habits.filter(h=>h.days.includes(new Date().getDay())),done=due.filter(h=>h.done&&h.done[today()]).length;sub.textContent=`${done} of ${due.length} today`}
  const pop=el.querySelector('.hp-mw .sp-pop');
  if(pop&&cmDesk()&&!pop.querySelector('[data-cmweeks]'))pop.insertAdjacentHTML('afterbegin',`<button type="button" role="menuitem" data-cmweeks>${cmHabitWeeks?'Hide week switch':'Past weeks'}</button>`);
  el.classList.toggle('cm-weeks',cmHabitWeeks||el.dataset.past==='1');return r};
$('rhythmPg').addEventListener('click',e=>{if(!e.target.closest('[data-cmweeks]'))return;e.stopPropagation();cmHabitWeeks=!cmHabitWeeks;haptic(4);drawRhythm()},true);

/* computers: on Habits and Metrics the + adds that page's thing */
document.addEventListener('click',e=>{if(!cmDesk()||!e.target.closest('#dAdd,#addBtn,.fab,#nwFab'))return;
  const b=rhOn?document.querySelector('#rhythmPg .hp-new, #rhythmPg [data-hbnew]:not([role=menuitem])'):typeof mtOn!=='undefined'&&mtOn?document.querySelector('#metricsPg [data-mtnewmenu]'):null;
  if(b){e.preventDefault();e.stopImmediatePropagation();setTimeout(()=>b.click(),0)}},true);

/* Inbox: one capture field */
const _cmIb=drawInbox;
drawInbox=function(){const r=_cmIb.apply(this,arguments);const el=$('ibIn'),n=$('ibNew');
  if(n)n.placeholder=cmDesk()?'Capture a task or note…':'Capture a task…';
  el.classList.toggle('cm-empty',!inboxItems().length&&!inboxNotes().length);return r};

/* desktop details: the button closes (changes save as you type) */
const _cmDet=drawDetail;
drawDetail=function(){const r=_cmDet.apply(this,arguments);const b=$('dClose');b.setAttribute('aria-label','Close');return r};

/* Welcome: one screen. Work + Personal to start. */
$('inNext').onclick=()=>{haptic(5);if(inReplay){closeIntro();return}inPick=new Set(['Work','Personal']);startFresh()};
const _cmIntro=drawIntro;
drawIntro=function(){inStep=0;_cmIntro.apply(this,arguments);$('inNext').textContent=inReplay?'Back to my tasks':'Get started';$('inNext').disabled=false;$('inAlt').hidden=inReplay};
$('intro').querySelector('.in-step').insertAdjacentHTML('afterbegin',`<div class="cm-mark" aria-hidden="true">${sunIcon('cm-sun')}</div>`);

cmBoardApply();if($('intro').classList.contains('on'))drawIntro();render();

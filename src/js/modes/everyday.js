/* ---------- Everyday touches (work with any mode, and with none) ----------
   A · One + for everything: the add sheet offers Task · Note · Habit. Each kind appears only when its
       feature is on (Inbox, Habits), so with everything off it is just "Add task".
   C · Starter picks: Habits never starts on an empty page; Settings → Modes offers a few ready-made ones. */
var addKind='task',addKindNext=null;
var HB_STARTERS=[['💧','Drink water'],['🏃','Move 30 minutes'],['📖','Read 20 pages'],['🧘','Meditate'],['📵','Phone away at night'],['🛏️','Bed by 11']];
/* ---------- A · one + for everything ---------- */
/* the kinds row only appears when a mode adds something; with modes off it is just "Add task", as before */
function addKinds(){const k=[['task','Task']];
  if(typeof inboxOn==='function'&&inboxOn())k.push(['note','Note']);if(habitsOn())k.push(['habit','Habit']);return k}
const AK_IC={task:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="5"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
  note:I_NOTE2,habit:RH_ICON,};
let addHb={days:[0,1,2,3,4,5,6],space:null},addNote={pin:false};
document.querySelector('#addSheet .grab').insertAdjacentHTML('afterend','<div class="ak-row" id="addKinds" role="tablist" aria-label="What to add" hidden></div>');
$('newTitle').insertAdjacentHTML('afterend','<div class="ak-extra" id="addExtra" hidden></div>');
/* a habit or a goal can sit in a space, but doesn't have to */
const akSpaces=(cur,attr)=>S.spaces.length?`<div class="lbl">Space <span class="ak-opt">Optional</span></div><div class="opts row-scroll"><button class="opt${!cur?' on':''}" data-${attr}="">No space</button>${orderedSpaces().map(sp=>`<button class="opt sp-opt${cur===sp.id?' on':''}" data-${attr}="${sp.id}">${spMini(sp)}${esc(sp.name)}</button>`).join('')}</div>`:'';
/* typing "#work" or "30m" in a new task picks that space (or list) and time; the words come out of the title */
function akTag(w){const k=srchNorm(w),n=x=>srchNorm(x.name).replace(/\s+/g,'');
  const ls=inSpaceMode()?S.lists.filter(l=>l.space===S.space):S.lists,sps=inSpaceMode()?[]:orderedSpaces();
  const hit=a=>a.find(x=>n(x)===k)||a.find(x=>n(x).startsWith(k));
  const sp=hit(sps);if(sp){const l=S.lists.filter(x=>x.space===sp.id),d=S.cfg.defList;return {space:sp.id,list:(l.find(x=>x.id===d)||l[0]||{}).id}}
  const l=hit(ls);return l?{space:l.space,list:l.id}:null}
function akParse(v){const out={};let t=String(v||'');
  t=t.replace(/(^|\s)(\d{1,3}(?:[.,]\d)?)\s?(m|min|mins|h|hr|hrs)(?=\s|$)/i,(all,pre,n,u)=>{const x=parseFloat(n.replace(',','.')),m=Math.round(/^h/i.test(u)?x*60:x);if(m>0&&m<=600){out.est=m;return pre}return all});
  t=t.replace(/(^|\s)#([^\s#]+)(?=\s|$)/,(all,pre,w)=>{const h=akTag(w);if(h&&h.list){Object.assign(out,h);return pre}return all});
  out.title=t.replace(/\s{2,}/g,' ').trim();return out}
let akBase=null; // the picks before anything was typed, so deleting "#work" puts them back
function akApply(){if(addKind!=='task'||!draft)return;if(!akBase)akBase={space:draft.space,list:draft.list,est:draft.est};
  const p=akParse($('newTitle').value);Object.assign(draft,akBase,p.list?{space:p.space,list:p.list}:{},p.est?{est:p.est}:{});drawAdd();$('saveBtn').disabled=!p.title}
function drawKinds(){
  const ks=addKinds(),row=$('addKinds');if(!ks.some(k=>k[0]===addKind))addKind='task';
  /* 0.339 phones: Task · Note · List · ··· — the rest (Space, Habit, Goal) behind ··· (CSS hides .ak-x until .more) */
  const many=ks.length>4;
  row.hidden=ks.length<2;row.innerHTML=ks.map(([k,l],i)=>`<button role="tab" data-ak="${k}" class="${addKind===k?'on':''}${many&&i>2?' ak-x':''}" aria-selected="${addKind===k}">${AK_IC[k]}${l}</button>`).join('')
    +(many?`<button class="ak-more" data-akmore aria-expanded="${!!akMore}" aria-label="${akMore?'Fewer':'More'}: ${ks.slice(3).map(x=>x[1]).join(', ')}">···</button>`:'');
  row.classList.toggle('more',!!akMore);
  $('addSheet').dataset.kind=addKind;
  const t=$('newTitle'),x=$('addExtra');
  t.placeholder={task:'What needs doing?',note:'',habit:'New habit, e.g. Read 10 pages'}[addKind];
  $('saveBtn').textContent={task:'Add task',note:'Save note',habit:'Add habit'}[addKind];
  x.hidden=false;
  if(addKind==='task'){const multi=inSpaceMode()?S.lists.filter(l=>l.space===S.space).length>1:S.spaces.length>1;
    x.innerHTML=`<p class="ak-tip">Tip: type ${multi?`<b>#${inSpaceMode()?'list':'space'}</b> or `:''}<b>30m</b> and it’s set for you.</p>`}
  else if(addKind==='note'){const a=$('akNote'),keep=a?a.value:'';
    x.innerHTML=`<textarea class="field ak-note" id="akNote" rows="5" placeholder="Write anything. The first line becomes the title." aria-label="Note"></textarea>
      <div class="opts ak-nrow"><button class="opt${addNote.pin?' on':''}" data-akpin aria-pressed="${addNote.pin}">${I_PIN}Pin to top</button><span class="ak-where">Saved to Inbox › Notes</span></div>`;
    $('akNote').value=keep}
  else if(addKind==='habit'){const pre=[['all','Every day',[0,1,2,3,4,5,6]],['wk','Weekdays',[1,2,3,4,5]],['we','Weekends',[0,6]]];
    x.innerHTML=`<div class="lbl">How often</div><div class="opts">${pre.map(([k,l,d])=>`<button class="opt${String(addHb.days)===String(d)?' on':''}" data-akd="${k}">${l}</button>`).join('')}</div>${akSpaces(addHb.space,'akhs')}`}
  const sb=$('saveBtn'),ink=addKind==='note';
  sb.style.background=addKind==='task'?color(draft?draft.stage:'today'):'var(--today)';sb.style.color=''; /* ④ 0.321: Save note / goal use the accent like every main button (were black/white) */
  sb.disabled=!(addKind==='note'?($('akNote').value.trim()):t.value.trim());
}
var akMore=false;
$('addKinds').addEventListener('click',e=>{if(e.target.closest('[data-akmore]')){akMore=!akMore;haptic(4);drawKinds();return}const b=e.target.closest('[data-ak]');if(!b)return;akMore=false;const was=addKind;addKind=b.dataset.ak;haptic(5);
  /* what's typed comes along when you switch between a one-line kind and a note */
  const a=$('akNote'),i=$('newTitle');if(addKind==='note'&&was!=='note'&&a&&!a.value.trim()&&i.value.trim())a.value=i.value;else if(was==='note'&&addKind!=='note'&&a&&!i.value.trim()&&a.value.trim())i.value=nbTitle(a.value);
  if(addKind==='task'){drawAdd();akApply()}drawKinds();(addKind==='note'?$('akNote'):$('newTitle')).focus()});
$('addExtra').addEventListener('click',e=>{
  const d=e.target.closest('[data-akd]');if(d){addHb.days={all:[0,1,2,3,4,5,6],wk:[1,2,3,4,5],we:[0,6]}[d.dataset.akd];haptic(4);return drawKinds()}
  const hs=e.target.closest('[data-akhs]');if(hs){addHb.space=hs.dataset.akhs||null;haptic(4);return drawKinds()}
  if(e.target.closest('[data-akpin]')){addNote.pin=!addNote.pin;haptic(4);return drawKinds()}});
$('addExtra').addEventListener('input',e=>{if(e.target.id==='akNote')$('saveBtn').disabled=!e.target.value.trim()});
$('addExtra').addEventListener('keydown',e=>{if(e.target.id==='akNote'&&e.key==='Enter'&&(e.metaKey||e.ctrlKey)&&e.target.value.trim()){e.preventDefault();$('saveBtn').click()}});
$('newTitle').addEventListener('input',()=>{if(addKind==='task')akApply();else drawKinds()});
const _akOpen=$('addBtn').onclick;
$('addBtn').onclick=e=>{addKind=addKindNext||'task';addKindNext=null;akBase=null;const sp=inSpaceMode()&&spaceOf(S.space)?S.space:null; // inside a space, a new habit or goal starts there
  addHb={days:[0,1,2,3,4,5,6],space:sp};addNote={pin:false};const a=$('akNote');if(a)a.value='';_akOpen(e);drawKinds()};
/* picking a space, list or time by hand makes it the new starting point for what's typed */
['optSpace','optList','optEst'].forEach(id=>$(id).addEventListener('click',()=>{if(draft)akBase={space:draft.space,list:draft.list,est:draft.est}}));
const _akSave=$('saveBtn').onclick;
$('saveBtn').onclick=()=>{
  if(addKind==='task'){const i=$('newTitle'),p=akParse(i.value);if(!p.title)return;i.value=p.title;return _akSave()}
  if(addKind==='note'){const v=($('akNote').value||'').trim();if(!v)return;
    const t={id:newId(),title:nbTitle(v),stage:'backlog',list:null,est:0,subs:[],notes:v,repeat:'none',inbox:true,note:true,created:Date.now(),...(addNote.pin?{pin:true}:{})};
    closeSheets();commit(()=>S.tasks.push(t),'Note saved to Inbox');try{sfx('add')}catch(e){}return}
  const v=$('newTitle').value.trim();if(!v)return;
  if(addKind==='habit'){if(hbAll().length>=HB_MAX){toast(`Up to ${HB_MAX} habits. Fewer, kept daily, beat many.`);return}
    const sp=addHb.space&&spaceOf(addHb.space)?addHb.space:null,days=[...addHb.days];
    closeSheets();commit(()=>{S.habits=S.habits||[];S.habits.push({id:'h'+newId(),name:v,e:hbIcon(v),space:sp,days,done:{},created:Date.now()})},`${v} added`);try{sfx('add')}catch(e){}return}
};

/* ---------- evening ---------- */
function eveningNow(){const at=+C().hbCiAt;return new Date().getHours()>=(Number.isFinite(at)?at:19)}
/* Home shows one nudge at a time, the most timely first: tonight's check-in, then the backup reminder */
function homeNudge(){return ciCard()||backupCard()}
document.addEventListener('click',e=>{if(!e.target.closest('[data-hbstart]'))return;e.stopPropagation();e.preventDefault();hbStartAdd()},true);

/* ---------- C · starter picks (Settings → Modes) ---------- */
let hbPicks=new Set();
function hbStarters(){if(hbAll().length)return '';
  return `<div class="st-pick"><b>Start with a few</b><small>Pick up to 3. You can change them any time.</small><div class="st-grid">${HB_STARTERS.map(([e,n],i)=>`<button class="st-c${hbPicks.has(i)?' on':''}" data-hbpick="${i}" aria-pressed="${hbPicks.has(i)}"><em>${e}</em>${n}</button>`).join('')}</div>
    <button class="primary st-go" data-hbstart ${hbPicks.size?'':'disabled'}>${hbPicks.size?`Add ${hbPicks.size} ${hbPicks.size===1?'habit':'habits'}`:'Pick a few'}</button></div>`}
function hbStartAdd(){if(!hbPicks.size)return;const sp=null;const picks=[...hbPicks].map(i=>HB_STARTERS[i]);hbPicks=new Set();
  commit(()=>{S.habits=S.habits||[];picks.forEach(([e,n])=>S.habits.push({id:'h'+newId(),name:n,e,space:sp,days:[0,1,2,3,4,5,6],done:{},created:Date.now()}))},`${picks.length} ${picks.length===1?'habit':'habits'} added`);
  if(settingsOpen())drawSettings()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hbpick]');if(!b)return;e.stopPropagation();const i=+b.dataset.hbpick;
  if(hbPicks.has(i))hbPicks.delete(i);else if(hbPicks.size<3)hbPicks.add(i);else{toast('Three is a great start');return}haptic(4);drawSettings()},true);
/* ---------- Settings → Modes: one card per mode; turning a mode on unfolds its own options inside its card ---------- */
var mdJust=null;
document.addEventListener('click',e=>{const t=e.target.closest('#setIn .md-card [data-tg]');if(t&&['habits','mx','pri','imp','tags','inbox'].includes(t.dataset.tg)&&!C()[t.dataset.tg])mdJust=t.dataset.tg},true);
function modesPage(){return hkCall('modesPage',modesPage__core,this,arguments)}
function modesPage__core(){
  const c=C(),hOn=habitsOn(),n=hbAll().length;
  const card=(k,ic,name,sub,on,body)=>`<div class="md-card${on?' on':''}" data-md="${k}"><div class="md-head"><span class="md-ic">${ic}</span><span class="md-t"><b>${name}</b><small>${sub}</small></span>${tg(k)}</div>
    ${on?`<div class="md-body${mdJust===k?' in':''}">${body}</div>`:''}</div>`;
  const link=(page,label,hint)=>`<button class="link-row md-link" data-page="${page}">${label}<span class="hint">${hint}${CHEV}</span></button>`;
  const ev=hOn&&c.hbCi!==false;
  const html=`<p class="sub-p">Extra ways to use Windaday. Turn a mode off and it disappears everywhere. Your data stays safe and comes back when you turn it on again.</p>
  <div class="md-list">
  ${card('inbox',IB_ICON,'Inbox','A calm place for loose tasks and notes',c.inbox!==false,
    `${row('Badge on the Inbox',tg('ibBadge'),'Show how many items are waiting')}`)}
  ${card('habits',RH_ICON,'Habits','Small daily wins with gentle sunrise streaks',hOn,
    `${hbStarters()}${link('habits','Your habits',n?`${n} of ${HB_MAX}`:'None yet')}
     ${row('Page view',`<div class="segc">${sOpt('hbView','grid','Week grid')}${sOpt('hbView','sun','Sunrise')}</div>`)}
     ${row('Evening check-in',tg('hbCi'),'A short card on Home when habits are left')}
     ${row('On Home',tg('wHabits'),'A habits card on Home. Tap to tick.')}
     ${c.wHabits?row('Widget style',`<div class="segc">${sOpt('hwStyle','auto','Default')}${sOpt('hwStyle','one','One at a time')}${sOpt('hwStyle','tiles','Big tiles')}${sOpt('hwStyle','pills','Pills')}</div>`,'On phones. Default: a row of ticks in the Also today card'):''}`)}
  ${card('mx',MX_ICON,'KPIs & OKRs','Key numbers and quarterly results for each space',mxOn(),
    `<p class="md-note">Open them from the gauge on a space’s page. In a task, “Counts toward” links it to a KPI or key result.</p>
     ${row('On Home',tg('wMx'),'Your KPIs and OKRs from every space, the ones furthest behind first')}
     ${c.wMx!==false?row('Widget style',`<div class="segc">${sOpt('mxHw','auto','Default')}${sOpt('mxHw','focus','Focus')}${sOpt('mxHw','rings','Rings')}${sOpt('mxHw','bars','Bars')}</div>`,'On phones. Default: Focus'):''}`)}
  </div>
  ${ev?`<div class="set-sec"><h3>Everyday</h3><div class="md-list"><div class="md-card md-plain">${row('Evening starts at',`<div class="segc">${[17,19,21].map(x=>sOpt('hbCiAt',x,`${x-12} pm`)).join('')}</div>`,'When evening cards appear on Home')}</div></div></div>`:''}`;
  mdJust=null;return html};

/* ---------- 0.354: calm Funnel, New KPI and Stats. One thing per screen; the rest sits under ··· ---------- */
const cmPhone=()=>!matchMedia('(min-width:1100px)').matches;
const cmDots=(attr,label)=>`<button class="cm-dots" ${attr} aria-label="${label}">···</button>`;

/* Funnel (phones): the step you're on, as one number and one button */
let cmFnFull=false;
const cmOne=n=>{const w=n.toLowerCase();return /ies$/.test(w)?w.slice(0,-3)+'y':/[^s]s$/.test(w)?w.slice(0,-1):w};
const cmFnCalm=()=>cmPhone()&&!cmFnFull&&!fnEdit&&!fnPast()&&fnReady();
const _cm2Fn=drawFunnel;
drawFunnel=function(){const r=_cm2Fn.apply(this,arguments);const el=$('fnIn');if(!fnOn)return r;
  const calm=cmFnCalm();el.classList.toggle('cm-one',calm);el.classList.toggle('cm-full',cmPhone()&&cmFnFull);if(!calm)return r;
  const m=fnModel(),st=m.steps[m.sel],s=m.stats[m.sel],name=listOf(st.list).name;
  el.innerHTML=`<div class="set-top ib-top"><button class="icon-btn" id="fnBack" aria-label="Back">${BACK_SVG}</button>${cmDots('data-cmfn','More: steps, tasks and options')}</div>
    <h1 class="ib-h wn-h">Funnel</h1>
    <div class="cm-big">${fnNoteHTML()}<p class="cm-num" aria-label="${s.c}${s.goal?' of '+s.goal:''} ${fnEsc(name)}">${s.c}${s.goal?`<span>/${s.goal}</span>`:''}</p>
      <b>${esc(name)}</b><small>Step ${m.sel+1} of ${m.steps.length}</small></div>
    <button class="cm-cta" data-cmplus>+1 ${esc(cmOne(name))}</button>`;
  return r};
/* +1 records one finished item in this step; your own tasks are never ticked for you */
function cmPlusOne(){const m=fnModel(),st=m.steps[m.sel];if(!st)return;const one=cmOne(listOf(st.list).name),t=newTask(`+1 ${one}`,'today',st.list,0);
  commit(()=>{S.tasks.push(t);setStage(t,'done')},`+1 ${one}`);haptic([8,30,12]);try{sfx('tick')}catch(e){}fnAfterTick(m,fnModel());drawFunnel()}
function cmFnMenu(btn){const m=fnModel();
  const full=()=>{cmFnFull=true;drawFunnel()};
  cxOpen(btn,[...m.steps.map((st,i)=>({t:`${listOf(st.list).name}${m.stats[i].goal?` · ${m.stats[i].c}/${m.stats[i].goal}`:''}${m.open[i]?'':' · locked'}`,ic:i===m.sel?FN_TICK:'',
      act:()=>{if(m.open[i]){fnSel=st.list;drawFunnel()}else{fnAsk=st.list;full()}}})),
    {t:'Tasks and past days',ic:ARR_R,act:full},{t:'Edit steps',ic:PEN_S,act:()=>{fnEdit=true;drawFunnel()}},
    ...(typeof journalOn==='function'&&journalOn()?[{t:'Evening line',ic:FN_PEN,act:openJournal}]:[])])}
$('funnelPg').addEventListener('click',e=>{
  if(e.target.closest('[data-cmplus]')){e.stopPropagation();return cmPlusOne()}
  const d=e.target.closest('[data-cmfn]');if(d){e.stopPropagation();return cmFnMenu(d)}
  if(e.target.closest('#fnBack')&&cmFnFull&&!fnEdit&&cmPhone()){e.stopPropagation();cmFnFull=false;fnDay=null;fnAsk=null;haptic(4);drawFunnel()}},true);
const _cm2FnOpen=openFunnel;openFunnel=function(){cmFnFull=false;fnSel=null;return _cm2FnOpen.apply(this,arguments)};

/* New KPI: a name, one line for the target, Add */
const _cm2Kpi=mxKpiForm;
mxKpiForm=function(sname){const h=_cm2Kpi.apply(this,arguments);if(mxDraft.id)return h;
  const d=mxDraft.v,adv=!!mxDraft.adv,line=`${d.target===''?'Set a target':esc(String(d.target))}${d.unit?' '+esc(d.unit):''} a ${d.period}`;
  const box=document.createElement('div');box.innerHTML=h;const f=box.querySelector('.mx-form');
  f.classList.add('cm-kpi');f.classList.toggle('adv',adv);
  const name=f.querySelector('[data-mxf="name"]');name.placeholder='What to count?';name.setAttribute('aria-label','What to count?');
  name.closest('.mx-f').insertAdjacentHTML('afterend',`<button type="button" class="cm-line" data-cmkpi aria-expanded="${adv}">${line}</button>`);
  f.querySelector('[data-mxsave]').textContent='Add';
  return box.innerHTML};
const _cm2New=mxNew;
mxNew=function(kind){const r=_cm2New.apply(this,arguments);if(kind==='kpi'&&mxDraft&&!mxDraft.id&&mxDraft.v.target===''){mxDraft.v.target=50;mxDraw()}return r};
$('mxPg').addEventListener('click',e=>{if(!e.target.closest('[data-cmkpi]'))return;e.stopPropagation();mxDraft.adv=!mxDraft.adv;haptic(4);mxDraw()},true);

/* New goal (OKR): one question, then Add. Key results and the end date are one tap away. */
const _cm2Okr=mxOkrForm;
mxOkrForm=function(sname){const h=_cm2Okr.apply(this,arguments);if(mxDraft.id)return h;
  const d=mxDraft.v,adv=!!mxDraft.adv;
  const box=document.createElement('div');box.innerHTML=h;const f=box.querySelector('.mx-form');
  f.classList.add('cm-kpi','cm-okr');f.classList.toggle('adv',adv);
  const name=f.querySelector('[data-mxf="name"]');const ta=document.createElement('textarea');for(const a of name.getAttributeNames())if(a!=='value')ta.setAttribute(a,name.getAttribute(a));
  ta.rows=2;ta.textContent=d.name;ta.placeholder='What do you want to achieve?';ta.setAttribute('aria-label','What do you want to achieve?');name.replaceWith(ta);
  const end=new Date(d.end+'T12:00:00'),when=isNaN(end)?'':` · ends ${end.toLocaleDateString('en-GB',{day:'numeric',month:'short'})}`;
  ta.closest('.mx-f').insertAdjacentHTML('afterend',`<button type="button" class="cm-line" data-cmkpi aria-expanded="${adv}">${adv?'Fewer options':'Add key results'+when}</button>`);
  f.querySelector('[data-mxsave]').textContent='Add';
  return box.innerHTML};
/* the goal's name is a two-line box: Enter saves, as in every other name field */
$('mxIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.cm-okr textarea[data-mxf="name"]')){e.preventDefault();mxSave()}});
/* no key result typed: the goal gets one plain "Progress" result (0 to 100 %) you can update or rename */
const _cm2Save=mxSave;
mxSave=function(){const x=mxDraft;
  if(x&&x.kind==='okr'&&!x.id&&String(x.v.name||'').trim()&&x.v.krs.every(r=>!String(r.name||'').trim()&&(r.target===''||r.target==null)))
    x.v.krs=[{id:null,name:'Progress',from:0,target:100,unit:'%'}];
  return _cm2Save.apply(this,arguments)};

/* Stats (phones): this week as one number and seven dots */
let cmStatsFull=false;
function cmWeek(){const done=S.tasks.filter(t=>t.doneAt&&t.doneAt>Date.now()-7*DAY);
  const days=[6,5,4,3,2,1,0].map(i=>{const at=Date.now()-i*DAY,k=dkey(at);
    return `<span class="${i?'':'now'}${done.some(t=>dkey(t.doneAt)===k)?' on':''}"><i></i>${new Date(at).toLocaleDateString(undefined,{weekday:'narrow'})}</span>`}).join('');
  return `<div class="cm-big cm-stats"><p class="cm-num">${done.length}</p><small>${done.length===1?'task':'tasks'} done this week</small><div class="cm-week" aria-hidden="true">${days}</div></div>`}
const _cm2You=youBody;
youBody=function(){const r=_cm2You.apply(this,arguments);const el=$('setIn');
  const calm=youTab==='stats'&&cmPhone()&&!cmStatsFull;el.classList.toggle('cm-one',calm);el.classList.toggle('cm-full',cmPhone()&&cmFnFull);
  if(calm)el.innerHTML=`<div class="set-top you-subtop"><button class="icon-btn" id="youBackP" aria-label="Back to your profile">${BACK_SVG}</button>${cmDots('data-cmstats','All your numbers')}</div><h1 class="ib-h">Stats</h1>${cmWeek()}`;
  return r};
$('setIn').addEventListener('click',e=>{if(e.target.closest('[data-cmstats]')){e.stopPropagation();cmStatsFull=true;haptic(4);return drawSettings()}
  if(e.target.closest('[data-yt="stats"],#youBackP'))cmStatsFull=false},true);
const _cm2Draw=drawSettings;drawSettings=function(){const r=_cm2Draw.apply(this,arguments);if(!(setView==='you'&&youTab==='stats'))$('setIn').classList.remove('cm-one');return r};
const _cm2Youo=openYou;openYou=function(){cmStatsFull=false;return _cm2Youo.apply(this,arguments)};

/* turning a tablet or resizing a window crosses the phone/computer line: redraw so the open screen matches its size */
matchMedia('(min-width:1100px)').addEventListener('change',()=>{try{render();if(fnOn)drawFunnel()}catch(err){console.error(err)}});

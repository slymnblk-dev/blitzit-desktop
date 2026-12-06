/* ---------- Inbox, "two quiet halves" (0.266) ----------
   Tasks to sort on one side, notes like paper on the other (stacked on phones). No tabs, no Sort:
   both halves are ordered by when you added them (newest first), grouped by day (Today, Yesterday, a date).
   Each day folds away with one tap and stays folded (this device). Each half has its own quiet add line:
   tasks add on Enter; notes add on Enter (Shift + Enter for a new line). Pinned notes sit on top. */
var ibFold=(()=>{try{return new Set(JSON.parse(localStorage.getItem('wd-ibfold')||'[]'))}catch(e){return new Set()}})();
const ibFoldSave=()=>{try{localStorage.setItem('wd-ibfold',JSON.stringify([...ibFold].slice(-60)))}catch(e){}};
const ibDayKey=ms=>{const d=new Date(ms||Date.now());return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function ibDayName(ms){const d=new Date(ms||Date.now()),t=new Date();t.setHours(0,0,0,0);const x=new Date(d);x.setHours(0,0,0,0);const days=Math.round((t-x)/DAY);
  if(days===0)return 'Today';if(days===1)return 'Yesterday';
  return d.toLocaleDateString(undefined,days<7?{weekday:'long'}:{weekday:'short',month:'short',day:'numeric'})}
/* newest first, by the day they were added */
function ibGroups(list){const g=[];for(const t of [...list].sort((a,b)=>(b.created||0)-(a.created||0))){const k=ibDayKey(t.created);let x=g.find(y=>y.k===k);if(!x){x={k,name:ibDayName(t.created),items:[]};g.push(x)}x.items.push(t)}return g}
const ibTime=t=>t.created?new Date(t.created).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):'';
function ibDayHead(side,g){const id=side+':'+g.k,f=ibFold.has(id);
  return `<button class="ib2-day${f?' folded':''}" data-ibfold="${id}" aria-expanded="${!f}"><span>${esc(g.name)}</span><small>${g.items.length}</small>${CHEV}</button>`}
/* a task row: same as before, without "Added …" (the day says it) */
const _ib2Row=ibRow;
ibRow=function(t){return _ib2Row(t).replace(/<span class="mi ib-when">[^<]*<\/span>/,'').replace(/<div class="meta"><\/div>/,'')};
function drawInbox(){
  const items=inboxItems(),notes=inboxNotes(),nT=items.length,nN=notes.length;
  const pinned=notes.filter(t=>t.pin),rest=notes.filter(t=>!t.pin);
  const sum=nT||nN?`${nT?`<b>${nT}</b> ${nT===1?'task':'tasks'} to sort`:'Nothing to sort'} · ${nN} ${nN===1?'note':'notes'}`:'All clear';
  const tGroups=ibGroups(items).map(g=>`<div class="ib2-g">${ibDayHead('t',g)}${ibFold.has('t:'+g.k)?'':`<ul class="list ib-list">${g.items.map(ibRow).join('')}</ul>`}</div>`).join('');
  const nGroups=(pinned.length?`<div class="ib2-g"><div class="ib2-day pin"><span>Pinned</span><small>${pinned.length}</small></div><div class="ib2-notes">${pinned.map(ibNoteCard).join('')}</div></div>`:'')
    +ibGroups(rest).map(g=>`<div class="ib2-g">${ibDayHead('n',g)}${ibFold.has('n:'+g.k)?'':`<div class="ib2-notes">${g.items.map(ibNoteCard).join('')}</div>`}</div>`).join('');
  /* 0.337: one capture field on top (Task | Note, Enter adds), the shared header, friendly empty cards */
  const note=ibCapK==='note';
  const field=note?`<textarea id="ibNewN" rows="1" placeholder="Capture a note…" maxlength="4000" aria-label="New note"></textarea>`
    :`<input id="ibNew" placeholder="Capture a task…" maxlength="120" enterkeyhint="done" autocomplete="off" aria-label="New task">`;
  const empty=(ic,t,x,btn)=>`<div class="ib3-empty"><span class="ib3-ei">${ic}</span><b>${t}</b><span>${x}</span>${btn||''}</div>`;
  $('ibIn').innerHTML=`${mhHead({title:'Inbox',h1cls:'ib-h',cls:'ib-head',sum,sumcls:'ib-sum'})}
    <div class="ib3-cap${note?' note':''}"><span class="ib3-ci" aria-hidden="true">${PLUS_S}</span>${field}
      <span class="ib3-k" role="group" aria-label="Capture as"><button data-ibk="task" aria-pressed="${!note}">Task</button><button data-ibk="note" aria-pressed="${note}">Note</button></span>
      <span class="ib3-hint" aria-hidden="true">${note?'Enter to add · Shift + Enter for a new line':'Enter to add'}</span></div>
    <div class="ib2">
      <section class="ib2-half" aria-label="Tasks to sort"><div class="ib2-cap"><span>To sort</span><small>${nT}</small></div>
        ${tGroups||empty(IB3_TRAY,'Nothing waiting','Anything you capture lands here. Send it to a list when you’re ready.')}</section>
      <section class="ib2-half ib2-nh" aria-label="Notes"><div class="ib2-cap note"><span>Notes</span><small>${nN}</small></div>
        ${nGroups||empty(IB3_NOTE,'No notes yet','Ideas and lists you want to keep, that aren’t tasks yet.',note?'':`<button class="ib3-eb" data-ibk="note">${PLUS_S}Add a note</button>`)}</section>
    </div>`;
  enterId=null;
};
ibKind='task';
var ibCapK='task'; // what the capture field adds: a task or a note (0.337)
var IB3_TRAY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l2.5-7h11L20 13v5H4z"/><path d="M4 13h5l1 2h4l1-2h5"/></svg>';
var IB3_NOTE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h9l4 4v12H6z"/><path d="M9 12h6M9 16h4"/></svg>';
function ib2AddNote(){const i=$('ibNewN'),v=(i&&i.value||'').trim();if(!v)return;
  const t={id:newId(),title:nbTitle(v),stage:'backlog',list:null,est:0,subs:[],notes:v,repeat:'none',inbox:true,note:true,created:Date.now()};
  S.tasks.push(t);enterId=t.id;save();sfx('add');haptic(8);drawInbox();if(typeof renderDesk==='function')renderDesk();$('ibNewN').focus()}
$('inboxPg').addEventListener('click',e=>{const f=e.target.closest('[data-ibfold]');if(!f)return;e.stopPropagation();const id=f.dataset.ibfold;
  ibFold.has(id)?ibFold.delete(id):ibFold.add(id);ibFoldSave();haptic(4);try{sfx('toggle')}catch(err){}drawInbox()},true);
$('inboxPg').addEventListener('keydown',e=>{if(e.target.id!=='ibNewN')return;
  if(e.key==='Escape'){if(e.target.value){e.target.value='';ibGrow(e.target);e.stopPropagation()}return}
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ib2AddNote()}},true);
$('inboxPg').addEventListener('input',e=>{if(e.target.id==='ibNewN')ibGrow(e.target)});
/* keep a note you're typing when the page redraws (edits, undo, sync) */
const _ib2Render=renderBelow('inbox-keep-typing');
renderLayer('inbox-keep-typing',function(d){const a=document.activeElement,typingN=ibOn&&a&&a.id==='ibNewN'?a.value:null;_ib2Render(d);
  if(typingN!=null){const n=$('ibNewN');if(n){n.value=typingN;ibGrow(n);n.focus()}}});

/* Task | Note on the capture field: keeps what you typed, focuses the field */
$('inboxPg').addEventListener('click',e=>{const k=e.target.closest('[data-ibk]');if(!k)return;e.stopPropagation();
  const f=$('ibNew')||$('ibNewN'),v=f?f.value:'';ibCapK=k.dataset.ibk;haptic(4);try{sfx('toggle')}catch(err){}drawInbox();
  const n=$('ibNew')||$('ibNewN');if(n){n.value=v;if(n.tagName==='TEXTAREA')ibGrow(n);n.focus()}},true);

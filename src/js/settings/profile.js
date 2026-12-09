/* ---------- you: profile, stats and account ---------- */
/* a calm, curated set: sky, nature, animals and a few focus objects */
const AVATARS=['🌅','☀️','🌙','🌊','🌿','🌸','🦊','🐼','🐯','🦁','🐨','🦉','🐙','🦋','🔥','⚡','💎','🎯','🚀','🎧','☕','🎨'];
const PERSON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.2-3.6 4-5.4 7-5.4s5.8 1.8 7 5.4"/></svg>';
let youTab='profile',accInYou=false;
function meName(){return String((S.cfg&&S.cfg.name)||'').trim()}
function greeting(){const h=new Date().getHours();return `${h<5?'Good night':h<12?'Good morning':h<18?'Good afternoon':'Good evening'}, ${meName().split(/\s+/)[0]}`}
function initials(){return meName().split(/\s+/).filter(Boolean).map(w=>[...w][0]).slice(0,2).join('').toUpperCase()}
const focusToday=()=>Math.round(((S.focusLog||{})[today()]||0)/60);
const goalMin=()=>+(S.cfg&&S.cfg.goalMin)||0;
const goalPct=()=>goalMin()?Math.min(100,Math.round(focusToday()/goalMin()*100)):0;
function avatarHTML(cls){
  const a=S.cfg&&S.cfg.avatar,img=S.cfg&&S.cfg.avatarImg,ini=initials();
  const face=img&&/^data:image\//.test(img)?`<img src="${img}" alt="">`:a?`<em>${esc(a)}</em>`:ini?`<b>${esc(ini)}</b>`:PERSON;
  return `<span class="av ${cls||''} ${goalMin()?'has-goal':''}" style="--p:${goalPct()}"><span class="av-in">${face}</span></span>`;
}
/* sync state for the dot: ok (synced), busy (syncing), warn (not signed in / problem), none (preview) */
function meState(){
  if(!CLOUD)return 'none';const u=window.__u,ss=window.__ss;
  if(!u)return 'warn';return ss==='synced'||ss==='off'?'ok':ss==='syncing'?'busy':'warn';
}
function meSub(){
  const st=meState();
  if(goalMin())return `${fmt(focusToday())} of ${fmt(goalMin())} focused`;
  return st==='warn'?(window.__u?'Sync paused':'Sign in to sync'):st==='ok'?'Synced':st==='busy'?'Syncing…':'Profile & stats';
}
function drawMe(){
  const st=meState(),dot=st==='none'?'':`<i class="me-dot ${st}"></i>`;
  const d=$('dMe');if(d)d.innerHTML=`<span class="me-a">${avatarHTML()}${dot}</span><span class="s-name me-t"><b>${esc(meName()||'You')}</b><small>${esc(meSub())}</small></span>`;
  const fm=$('fwMe');if(fm)fm.innerHTML=`<span class="me-a">${avatarHTML('sm')}${dot}</span>`;
  const m=$('setBtn');if(m)m.innerHTML=`<span class="me-a">${avatarHTML('sm')}${dot}</span>`;
}
function openYou(tab){
  youTab=tab||'profile';setView='you';lastView='you';drawSettings();
  $('settings').classList.add('on');$('scrim').classList.add('on');$('settings').scrollTop=0;haptic(5);
}
/* 0.342: Profile is one page (no tabs). Account, Stats and Download open from it as sub-pages with a Back row. */
const YOU_SUB={account:'Account',stats:'Stats',download:'Get the apps'};
function youHead(){
  if(youTab!=='profile')return `<div class="set-top you-subtop"><button class="icon-btn" id="youBackP" aria-label="Back to your profile">${BACK_SVG}</button><b class="you-subh">${YOU_SUB[youTab]||''}</b><span></span></div>`;
  const cloudOff=!CLOUD,u=window.__u,warn=CLOUD&&!u;
  const chip=cloudOff?'':`<span class="you-chip${warn?' warn':' ok'}"><i></i>${warn?'Not backed up yet':'Backed up'}</span>`;
  return `<div class="set-top"><button class="icon-btn" id="setBack" aria-label="Close">${BACK_SVG}</button><button class="you-set" id="youSet">Settings${CHEV}</button></div>
  <div class="you-head you2"><button class="you-av" id="youAv" type="button" aria-label="Change avatar">${avatarHTML('xl')}<span class="you-av-ed" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></span></button><div class="you-hl"><input class="you-name you-name-in" id="youName" maxlength="40" autocomplete="name" autocapitalize="words" enterkeyhint="done" spellcheck="false" placeholder="Add your name" aria-label="Your name" value="${esc(S.cfg.name||'')}">${chip}</div></div>`;
}
/* three numbers: streak, done this week, focused this week */
function youStats(){const wk=Date.now()-7*DAY,done=S.tasks.filter(t=>t.doneAt&&t.doneAt>wk).length,log=S.focusLog||{};
  let sec=0;for(let i=0;i<7;i++)sec+=+(log[dkey(Date.now()-i*DAY)])||0;const st=streak();
  const c=(v,l)=>`<div class="you-st"><b>${v}</b><small>${l}</small></div>`;
  return `<div class="you-stats">${c(st?`${st} ${st===1?'day':'days'}`:'0','streak')}${c(done,'done this week')}${c(sec>=60?fmt(Math.round(sec/60)):'0m','focused this week')}</div>`}
/* backup: a clear card when you're not signed in; one quiet row when you are */
function youBackup(){if(!CLOUD)return `<div class="you-rows"><button class="you-row" data-yt="account"><span class="cat-ic" aria-hidden="true">${YOU_IC.acc}</span><span class="you-rt"><b>Account</b><small>Sign in, sync and password</small></span>${CHEV}</button></div>`;
  const u=window.__u;
  if(u)return `<div class="you-rows"><button class="you-row" data-yt="account"><span class="cat-ic" aria-hidden="true">${YOU_IC.acc}</span><span class="you-rt"><b>Backed up</b><small>${esc(u.email||'Signed in')}</small></span>${CHEV}</button></div>`;
  return `<button class="you-bk" data-yt="account"><span class="you-rt"><b><i class="yt-dot" aria-hidden="true"></i>Back up your tasks</b><small>Sign in to sync your phone and computer.</small></span><span class="you-bkb">Sign in</span></button>`}
const YOU_IC={acc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z"/></svg>',
  stats:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg>',
  dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'};
/* is my data safe? a clear card at the top of Profile */
function youSafety(){
  if(!CLOUD)return '';const u=window.__u;
  if(u)return `<div class="safe-card ok"><span class="safe-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/></svg></span><span class="safe-t"><b>Your tasks are backed up</b><small>Signed in${u.email?' as '+esc(u.email):''}. They sync to all your devices.</small></span></div>`;
  return `<div class="safe-card warn"><span class="safe-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path d="M12 8.5v4.5"/><circle cx="12" cy="16.3" r=".6" fill="currentColor"/></svg></span><span class="safe-t"><b>Your tasks are only on this device</b><small>Clear your browser or lose this device and they’re gone. Sign in to back them up and use them everywhere.</small></span></div>`;
}
let avOpen=false;
/* Account tab: is my data safe, then sign in / sync / sign out */
function youAccount(){if(!CLOUD&&typeof accountPage!=='function')return '';accInYou=true;let h='';try{h=accountPage()}finally{accInYou=false}
  return `<div class="acc-tab" id="accSec">${h}</div>`}
function youProfile(){
  const c=C(),g=goalMin();
  return `${avOpen?`<div class="av-modal" id="avModal" role="dialog" aria-modal="true" aria-label="Choose your avatar"><div class="av-card">
    <div class="av-mh"><b>Choose your avatar</b><button class="icon-btn" id="avClose" type="button" aria-label="Close">${X}</button></div>
    <div class="av-grid">
    <label class="av-up ${c.avatarImg?'on':''}" title="${c.avatarImg?'Change photo':'Upload a photo'}">${c.avatarImg?`<img src="${c.avatarImg}" alt="">`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>`}<input type="file" id="avFile" accept="image/*" hidden></label>
    <button data-av="" class="${!c.avatar&&!c.avatarImg?'on':''}" aria-label="Initials">${initials()?`<b>${esc(initials())}</b>`:PERSON}</button>
    ${AVATARS.map(a=>`<button data-av="${a}" class="${!c.avatarImg&&c.avatar===a?'on':''}">${a}</button>`).join('')}</div>
    ${c.avatarImg?`<button class="ghost-btn" id="avRemove">Remove photo</button>`:''}</div></div>`:''}
  <div class="set-sec"><h3>Daily focus goal</h3>
    ${row('Goal',`<div class="segc">${[[0,'Off'],[60,'1h'],[120,'2h'],[180,'3h'],[240,'4h']].map(([v,l])=>`<button data-goal="${v}" class="${g===v?'on':''}">${l}</button>`).join('')}</div>`,'A ring around your avatar fills as you focus')}
    ${g?`<div class="you-goal"><div class="you-bar"><span style="width:${goalPct()}%"></span></div><span>${goalPct()>=100?'Goal reached today':`${fmt(Math.max(0,g-focusToday()))} to go today`}</span></div>${goalWeek()}`:''}
  </div>`;
}
/* last 7 days against the goal: full dot = goal met, faint = some focus */
function goalWeek(){
  const g=goalMin();if(!g)return '';const log=S.focusLog||{};
  const days=[...Array(7)].map((_,i)=>{const k=dkey(Date.now()-(6-i)*DAY);return {k,m:Math.round((log[k]||0)/60)}});
  const hit=days.filter(d=>d.m>=g).length;
  return `<div class="you-week">${days.map(d=>`<span class="${d.m>=g?'hit':d.m?'some':''} ${d.k===today()?'now':''}" title="${fmt(d.m)}"><i></i><em>${new Date(d.k+'T12:00').toLocaleDateString(undefined,{weekday:'narrow'})}</em></span>`).join('')}<b>${hit} of 7 days</b></div>`;
}
/* photo avatar: cropped to a square and shrunk, so it stays small enough to sync */
function setAvatarPhoto(file){
  if(!file||!/^image\//.test(file.type))return toast('Choose an image file');
  const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{
    const z=192,c=document.createElement('canvas');c.width=c.height=z;const x=c.getContext('2d');
    const s=Math.min(im.width,im.height);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,z,z);
    S.cfg.avatarImg=c.toDataURL('image/jpeg',.85);save();drawMe();drawSettings();haptic(8);toast('Photo updated')};
    im.onerror=()=>toast('Couldn’t read that image');im.src=r.result};r.readAsDataURL(file);
}
/* ---------- Download tab: web app, Windows app, Mac (coming) ---------- */
const WIN_RELEASES='https://github.com/slymnblk-dev/blitzit-desktop/releases/latest';
const DL_ICO={
  web:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18h2"/></svg>',
  win:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5 10.5 4.4v7.1H3zM11.5 4.3 21 3v8.5h-9.5zM3 12.5h7.5v7.1L3 18.5zM11.5 12.5H21V21l-9.5-1.3z"/></svg>',
  mac:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'};
function dlPlatform(){const u=navigator.userAgent||'';
  if(/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return 'ios';
  if(/Android/.test(u))return 'android';if(/Mac/.test(u))return 'mac';if(/Win/.test(u))return 'win';return 'other'}
function dlStandalone(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}}
function youDownload(){
  const p=dlPlatform(),desk=DESK(),inst=dlStandalone()&&!desk;
  const how={ios:'In Safari, tap <b>Share</b> → <b>Add to Home Screen</b>.',android:'In Chrome, tap <b>⋮</b> → <b>Install app</b>.',
    mac:'In Chrome or Edge, click the <b>install icon</b> in the address bar. In Safari: <b>File → Add to Dock</b>.',
    win:'In Chrome or Edge, click the <b>install icon</b> in the address bar.',other:'In Chrome or Edge, use <b>Install app</b> in the browser menu.'}[p];
  const done=t=>`<span class="dl-ok">${DL_ICO.ok}${t}</span>`;
  const web=desk?`<p class="dl-how">On your phone, open <b>windaday.com</b> and add it to your home screen.</p>`
    :inst?done('Installed on this device')
    :installEvt?`<button class="dl-btn" id="dlWeb">Install web app</button>`
    :`<p class="dl-how">${how}</p>`;
  const win=desk?done(`You’re using it${UPD.current?` · version ${esc(UPD.current)}`:''}`)
    :`<button class="dl-btn" id="dlWin">Download for Windows</button><p class="dl-note">First time, Windows may say “protected your PC”: click <b>More info → Run anyway</b>.</p>`;
  const card=(k,t,tag,d,act,dim)=>`<div class="dl-card${dim?' dim':''}"><div class="dl-h"><span class="dl-ico">${DL_ICO[k]}</span><div class="dl-t"><b>${t}</b>${tag?`<em>${tag}</em>`:''}</div></div><p class="dl-d">${d}</p>${act}</div>`;
  return `<p class="sub-p dl-intro">Same tasks everywhere: sign in and they sync.</p><div class="dl-list">
    ${card('web','Web app','Phone & computer','Install it from your browser. Opens like a normal app, with its own icon. Works offline.',web,false)}
    ${card('win','Windows app','Recommended on PC','Adds a mini timer that floats on top, a tray icon and a <b>Ctrl+Alt+Shift+B</b> shortcut. Updates itself.',win,false)}
    ${card('mac','Mac app','Coming soon','Not ready yet. Until then, use the web app on your Mac.','',true)}
  </div>`;
}
async function dlWindows(btn){
  btn.classList.add('busy');btn.textContent='Starting download…';
  try{const r=await fetch('https://api.github.com/repos/slymnblk-dev/blitzit-desktop/releases/latest');
    const j=await r.json();const a=(j.assets||[]).find(x=>/x64-setup\.exe$/i.test(x.name));
    if(!a)throw 0;location.href=a.browser_download_url;toast('Download started')}
  catch(e){window.open(WIN_RELEASES,'_blank','noopener')}
  setTimeout(()=>{btn.classList.remove('busy');btn.textContent='Download for Windows'},2500);
}
function youMore(){return `<div class="you-rows"><button class="you-row" data-yt="stats"><span class="cat-ic" aria-hidden="true">${YOU_IC.stats}</span><span class="you-rt"><b>Stats</b><small>Your weeks, streaks and best days</small></span>${CHEV}</button>
  <button class="you-row" data-yt="download"><span class="cat-ic" aria-hidden="true">${YOU_IC.dl}</span><span class="you-rt"><b>Get the apps</b><small>Web app and Windows · Mac soon</small></span>${CHEV}</button></div>`}
function youBody(){
  const el=$('setIn');
  if(youTab==='stats'){
    drawStats();const seg=el.querySelector('#anRange');const top=el.querySelector('.set-top');if(top)top.remove();const h=el.querySelector('h1');if(h)h.remove();
    el.insertAdjacentHTML('afterbegin',youHead()+'<div class="you-range"></div>');if(seg)el.querySelector('.you-range').appendChild(seg);return;
  }
  if(youTab==='download'){el.innerHTML=youHead()+youDownload();return}
  if(youTab==='account'){el.innerHTML=youHead()+youAccount();return}
  el.innerHTML=youHead()+youStats()+youBackup()+youProfile()+youMore();
}
function setCfg(k,v){S.cfg[k]=v;applySettings();save();render();if(k==='cleanup'||k==='cleanupAfter')runCleanup(true);drawSettings()}

$('setIn').addEventListener('click',e=>{
  const c=C();
  if(e.target.closest('#setBack'))return closeSettings();
  const yt=e.target.closest('[data-yt]');if(yt){youTab=yt.dataset.yt;haptic(5);return drawSettings()}
  if(e.target.closest('#youBackP')){youTab='profile';haptic(5);drawSettings();$('settings').scrollTop=0;return}
  if(e.target.closest('#youSet')){setView='main';haptic(5);drawSettings();$('settings').scrollTop=0;return}
  if(e.target.closest('#youOpen')){youTab='profile';setView='you';haptic(5);drawSettings();$('settings').scrollTop=0;return}
  if(e.target.closest('#dlWeb')){if(installEvt){const ev=installEvt;ev.prompt();ev.userChoice.then(()=>{installEvt=null;drawSettings()}).catch(()=>{})}return}
  const dw=e.target.closest('#dlWin');if(dw){haptic(6);return dlWindows(dw)}
  if(e.target.closest('#avRemove')){delete S.cfg.avatarImg;haptic(6);save();drawMe();return drawSettings()}
  const thc=e.target.closest('.thc,.thp');if(thc)return themePick(thc.dataset.thm,thc.dataset.thid);
  const as=e.target.closest('#autoStart');if(as){const on=as.getAttribute('aria-pressed')!=='true';as.setAttribute('aria-pressed',on);haptic(6);sfx('toggle');setTimeout(()=>setAutostart(on),180);return}
  if(e.target.closest('#wlPlay')){closeSettings();setTimeout(()=>{sfxReady();playWelcome()},250);return}
  if(e.target.closest('#avToggle')){avOpen=!avOpen;haptic(5);return drawSettings()}
  if(e.target.closest('#youAv')){youTab='profile';avOpen=true;haptic(6);return drawSettings()}
  if(e.target.closest('#avClose')||e.target.id==='avModal'){avOpen=false;haptic(5);return drawSettings()}
  const av=e.target.closest('[data-av]');if(av){delete S.cfg.avatarImg;S.cfg.avatar=av.dataset.av;haptic(6);save();drawMe();drawSettings();
    setTimeout(()=>{if(avOpen){avOpen=false;drawSettings()}},260);return}
  const gl=e.target.closest('[data-goal]');if(gl){S.cfg.goalMin=+gl.dataset.goal;haptic(5);save();render();return drawSettings()}
  const pg=e.target.closest('[data-page]');
  if(pg){const id=pg.dataset.page;haptic(5);if(id==='archive'){arcFrom=setView;if(pg.dataset.arct)arcTab=pg.dataset.arct}
    setView=id;drawSettings();$('settings').scrollTop=0;return}
  if(!CLOUD){
    const pv=e.target.closest('[data-pv]');if(pv){pvState=pv.dataset.pv;authMsg='';haptic(5);return drawSettings()}
    if(e.target.closest('#accSend')){const em=($('accEmail').value||'').trim();
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){authMsg='Please enter a valid email.';return drawSettings()}
      authEmail=em;authMsg='';pvState='sent';return drawSettings()}
    if(e.target.closest('#accBack')){pvState='out';return drawSettings()}
    if(e.target.closest('#accResend'))return toast('Preview: email would be resent');
    if(e.target.closest('#accSync'))return toast('Preview: sync runs in the installed app');
    if(e.target.closest('#accOut')){pvState='out';toast('Preview: signed out');return drawSettings()}
    if(e.target.closest('.mail-open')){e.preventDefault();return toast('Preview: opens your inbox')}
    // preview: walk through the password screens without a real account
    if(e.target.closest('#accSignin')){pvState='in';authStep='email';toast('Preview: signed in');return drawSettings()}
    if(e.target.closest('#accSignup')){authEmail=($('accEmail').value||'').trim()||'you@email.com';authStep='confirm';return drawSettings()}
    if(e.target.closest('#accReset')){authEmail=($('accEmail').value||'').trim()||'you@email.com';authStep='resetSent';return drawSettings()}
    if(e.target.closest('#accSavePw')){pwOpen=false;authStep='email';toast('Preview: password saved');return drawSettings()}
    if(e.target.closest('#accResendConfirm'))return toast('Preview: email would be resent');
  }
  // password screens (shared by the real app and the preview)
  const eye=e.target.closest('#pwEye');
  if(eye){pwShow=!pwShow;const i=eye.parentNode.querySelector('input');if(i){i.type=pwShow?'text':'password';i.focus()}
    eye.innerHTML=pwShow?EYE_OFF:EYE;eye.setAttribute('aria-pressed',pwShow);eye.setAttribute('aria-label',pwShow?'Hide password':'Show password');return}
  const go=s=>{const em=$('accEmail');if(em)authEmail=em.value.trim();authStep=s;authMsg='';pwShow=false;haptic(5);drawSettings();setTimeout(()=>{const f=$('accEmail');if(f&&!f.value)f.focus()},60)};
  if(e.target.closest('#accToForgot'))return go('forgot');
  if(e.target.closest('#accToSignup'))return go('signup');
  if(e.target.closest('#accToSignin'))return go('email');
  if(e.target.closest('#accPwOpen')){pwOpen=true;authMsg='';haptic(5);drawSettings();setTimeout(()=>{const f=$('accNewPw');if(f)f.focus()},60);return}
  if(e.target.closest('#accPwCancel')){pwOpen=false;authMsg='';return drawSettings()}
  if(e.target.closest('#accSignin'))return accSignin();
  if(e.target.closest('#accSignup'))return accSignup();
  if(e.target.closest('#accReset'))return accReset();
  if(e.target.closest('#accSavePw'))return accSavePw();
  if(e.target.closest('#accResendConfirm'))return accResendConfirm();
  if(e.target.closest('#accSend'))return accSend();
  if(e.target.closest('#accVerify'))return accVerify();
  if(e.target.closest('#accLinkGo')){const v=($('accLink').value||'').trim();
    if(!/^https:\/\/[^\s]+(supabase\.co\/auth\/v1\/verify|access_token=|token_hash=|code=)/.test(v)){authMsg='That doesn’t look like the sign-in link from the email.';return drawSettings()}
    location.href=v;return}
  if(e.target.closest('#accBack')){authStep='email';authMsg='';return drawSettings()}
  if(e.target.closest('#accResend')){if(Date.now()<resendAt){authMsg=`You can resend in ${Math.ceil((resendAt-Date.now())/1000)}s.`;return drawSettings()}authStep='email';drawSettings();return accSend()}
  if(e.target.closest('#accSync')){reconcile(false);return}
  if(e.target.closest('#accOut')){sb.auth.signOut().catch(()=>{});user=null;onSignedOut();toast('Signed out');return}
  if(setView==='archive'&&arcClick(e))return;
  if(e.target.closest('#replayIntro')){closeSettings();if(S.space)goHome();return setTimeout(()=>tourStart(1),350)}
  if(e.target.closest('#subBack')&&setView==='sounds'){setView='appearance';haptic(5);drawSettings();return}
  const sn=e.target.closest('[data-snd]');if(sn){S.cfg.sfxStyle=sn.dataset.snd;S.cfgU=Date.now();sfxTry('done',sn.dataset.snd);haptic(5);save();return drawSettings()}
  const ce=e.target.closest('[data-celeb]');if(ce){S.cfg.celebStyle=ce.dataset.celeb;S.cfgU=Date.now();haptic(5);save();drawSettings();const r=ce.getBoundingClientRect();celebrate(doneToday()||3,r.left+30,r.top+r.height/2,ce.dataset.celeb);return}
  const sy=e.target.closest('[data-sndtry]');if(sy){sfxTry(sy.dataset.sndtry,sfxStyle().id);haptic(4);return}
  if(e.target.closest('#subBack')&&(setView==='habits'||setView==='goals')){setView='modes';haptic(5);drawSettings();$('settings').scrollTop=0;return}
  if(e.target.closest('#subBack')&&setView==='archive'){setView=arcFrom==='archive'?'data':arcFrom;haptic(5);drawSettings();return}
  if(e.target.closest('#subBack')){setView='main';openSw=null;haptic(5);drawSettings();$('settings').scrollTop=0;return}
  if(e.target.closest('#anBack')){setView='main';haptic(5);drawSettings();$('settings').scrollTop=0;return}
  const rg=e.target.closest('#anRange [data-r]');if(rg){anRange=+rg.dataset.r;haptic(5);return drawSettings()}
  const b=e.target.closest('[data-k]');
  if(b){let v=b.dataset.v;if(['defEst','pomoWork','pomoBreak','weekStart','cleanupAfter','collapseAt','celebEvery','hbCiAt'].includes(b.dataset.k))v=+v;haptic(5);setCfg(b.dataset.k,v);if(b.dataset.k==='sfxVol')sfxTry('done',sfxStyle().id);return}
  const t=e.target.closest('[data-tg]');
  if(t){const k=t.dataset.tg;t.setAttribute('aria-pressed',!c[k]);haptic(6);if(k==='uiSounds'&&!c[k])setTimeout(()=>sfx('done'),200);else sfx('toggle');setTimeout(()=>setCfg(k,!c[k]),180);return}
  const dl=e.target.closest('[data-deflist]');if(dl)return setCfg('defList',dl.dataset.deflist||null);
  const sw=e.target.closest('[data-sw]');if(sw){openSw=openSw===sw.dataset.sw?null:sw.dataset.sw;haptic(5);return drawSettings()}
  const pc=e.target.closest('.stg-sw [data-c]');
  if(pc){const id=pc.closest('.stg-sw').dataset.for;c.colors[id]=pc.dataset.c||null;haptic(6);applySettings();save();render();return drawSettings()}
  if(e.target.closest('#stReset')){c.names={...DEF_CFG.names};c.colors={...DEF_CFG.colors};openSw=null;applySettings();save();render();drawSettings();return toast('Stages reset')}
  if(e.target.closest('#setLists')){editing=true;nl=null;drawLists();openSheet('listSheet');onSheetClose=drawSettings;return}
  if(e.target.closest('#bkCopy')){
    const data=backupData();
    (navigator.clipboard?navigator.clipboard.writeText(data):Promise.reject()).then(()=>{S.lastBackup=Date.now();save();drawSettings();toast('Backup copied')}).catch(()=>{
      $('bkBox').classList.add('on');$('bkTxt').value=data;$('bkTxt').select();toast('Copy the text below')});
    return;
  }
  const fwb=e.target.closest('[data-fw]');if(fwb){haptic(5);return setCfg('fullWidth',fwb.dataset.fw==='1')}
  const fc=e.target.closest('[data-fcol]');if(fc){haptic(5);return setCfg('focusColor',fc.dataset.fcol)}
  if(e.target.closest('#updCheck')){UPD.latest?installUpdate():checkUpdate(true);return}
  if(e.target.closest('#bkFile')){doBackup();return}
  if(e.target.closest('#bkOpen')){$('bkBox').classList.toggle('on');$('bkTxt').value='';$('bkTxt').focus();return}
  if(e.target.closest('#bkGo')){
    const before=JSON.stringify({tasks:S.tasks,lists:S.lists,spaces:S.spaces,arch:S.arch||[],habits:S.habits||[],hchains:S.hchains||[],goals:S.goals||[],kpis:S.kpis||[],okrs:S.okrs||[],wins:S.wins||[],routines:S.routines||[],blocks:S.blocks||[],journal:S.journal||[],vision:S.vision||[],cfg:S.cfg,nid:S.nid,space:S.space,list:S.list});
    try{const d=JSON.parse($('bkTxt').value);if(!d||!Array.isArray(d.tasks)||!Array.isArray(d.lists))throw 0;
      const ok=d.tasks.filter(t=>t&&typeof t==='object'&&t.id!=null);if(d.tasks.length&&!ok.length)throw 0;
      const cfg=d.cfg&&typeof d.cfg==='object'?Object.assign({},DEF_CFG,d.cfg,{names:Object.assign({},DEF_CFG.names,d.cfg.names||{}),colors:Object.assign({},DEF_CFG.colors,d.cfg.colors||{})}):null;
      commit(()=>{S.tasks=d.tasks;S.lists=d.lists;S.spaces=Array.isArray(d.spaces)?d.spaces:null;S.arch=Array.isArray(d.arch)?d.arch:[];S.habits=Array.isArray(d.habits)?d.habits:(S.habits||[]);S.hchains=Array.isArray(d.hchains)?d.hchains:(S.hchains||[]);S.goals=Array.isArray(d.goals)?d.goals:(S.goals||[]);S.kpis=Array.isArray(d.kpis)?d.kpis:(S.kpis||[]);S.okrs=Array.isArray(d.okrs)?d.okrs:(S.okrs||[]);S.wins=Array.isArray(d.wins)?d.wins:(S.wins||[]);S.routines=Array.isArray(d.routines)?d.routines:(S.routines||[]);S.blocks=Array.isArray(d.blocks)?d.blocks:(S.blocks||[]);S.journal=Array.isArray(d.journal)?d.journal:(S.journal||[]);S.vision=Array.isArray(d.vision)?d.vision:(S.vision||[]);S.space=null;S.nid=Math.max(+d.nid||0,S.nid||0);S.list='all';migrateSpaces();if(cfg)S.cfg=cfg},'Backup restored');
      applySettings();render();drawSettings();
    }catch(_){try{Object.assign(S,JSON.parse(before));repairData();applySettings();save();render();drawSettings()}catch(e){}toast('That backup doesn’t look right. Nothing was changed.')}
    return;
  }
  if(e.target.closest('#demo')){haptic(6);return loadDemo()}
  if(e.target.closest('#wipe')||e.target.closest('#resetAll')){dzOpen=e.target.closest('#wipe')?'wipe':'reset';haptic(8);drawSettings();setTimeout(()=>{const i=$('dzIn');if(i){i.focus();i.scrollIntoView({block:'center',behavior:'smooth'})}},60);return}
  if(e.target.closest('#dzCancel')){dzOpen=null;haptic(5);return drawSettings()}
  if(e.target.closest('#dzGo')){const i=$('dzIn');if(!i||i.value.trim().toUpperCase()!==i.dataset.word)return;
    haptic(14);if(dzOpen==='wipe'){dzOpen=null;commit(()=>S.tasks=[],'All tasks deleted');drawSettings()}else resetAll();return}
});
$('setIn').addEventListener('change',e=>{if(e.target.id!=='bkFileIn'||!e.target.files[0])return;
  const r=new FileReader();r.onload=()=>{$('bkTxt').value=r.result;$('bkGo').click()};r.readAsText(e.target.files[0])});
$('setIn').addEventListener('change',e=>{if(e.target.id==='avFile'){setAvatarPhoto(e.target.files&&e.target.files[0]);e.target.value=''}});
$('setIn').addEventListener('keydown',e=>{if(e.target.id==='youName'&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
/* Esc closes just the avatar popup, not the whole page */
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&avOpen&&$('avModal')){e.preventDefault();e.stopImmediatePropagation();avOpen=false;drawSettings()}},true);
$('setIn').addEventListener('input',e=>{if(e.target.id==='youName'){S.cfg.name=e.target.value.slice(0,40);drawMe();clearTimeout(window.__nmT);window.__nmT=setTimeout(()=>{save();render()},500);return}const n=e.target.dataset.name;if(n)C().names[n]=e.target.value});
$('setIn').addEventListener('change',e=>{const n=e.target.dataset.name;if(n){C().names[n]=e.target.value.trim()||DEF_CFG.names[n];applySettings();save();render();if(!e.target.value.trim())e.target.value=C().names[n]}});
$('setIn').addEventListener('input',e=>{if(e.target.classList.contains('pw-in')){const h=$('pwHint');if(h)h.classList.toggle('ok',e.target.value.length>=PW_MIN)}});
$('setIn').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.classList.contains('pw-in')){e.preventDefault();const b=$('accSignin')||$('accSignup')||$('accSavePw');if(b)b.click();return}
  if(e.key==='Enter'&&e.target.id==='accEmail'&&(authStep==='forgot'||$('accPw'))){e.preventDefault();if(authStep==='forgot')return $('accReset').click();return $('accPw').focus()}
  if(e.key==='Enter'&&e.target.id==='accEmail'){e.preventDefault();return CLOUD?accSend():$('accSend').click()}if(e.key==='Enter'&&e.target.id==='accCode'){e.preventDefault();return accVerify()}if(e.target.dataset.name&&e.key==='Enter')e.target.blur()});
$('setBtn').onclick=()=>openYou();
$('dSet').onclick=openSettings;


/* ---------- danger zone: typed confirmation ----------
   Delete all tasks → type DELETE. Reset Windaday (tasks, spaces, lists, settings) → type RESET. */
let dzOpen=null;
const hasData=()=>S.tasks.length>0||(S.arch||[]).length>0;
function dzBox(kind){
  const signed=CLOUD&&window.__u,word=kind==='wipe'?'DELETE':'RESET';
  const txt=kind==='wipe'
    ?`This deletes all ${S.tasks.length} ${S.tasks.length===1?'task':'tasks'}${signed?' on every device you’re signed in on':''}. Your spaces, lists and settings stay.`
    :`This deletes every task, space and list, and puts all settings back to how they were at the start${signed?', on every device you’re signed in on':''}. You stay signed in.`;
  return `<div class="dz-box" id="dzBox"><b>${kind==='wipe'?'Delete all tasks?':'Reset Windaday?'}</b><p>${txt}</p>
    <label class="dz-l" for="dzIn">Type <code>${word}</code> to confirm</label>
    <input class="acc-in dz-in" id="dzIn" data-word="${word}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${word}">
    <div class="dz-btns"><button class="ghost-btn" id="dzCancel" type="button">Cancel</button><button class="dz-go" id="dzGo" type="button" disabled>${kind==='wipe'?'Delete all tasks':'Reset everything'}</button></div></div>`;
}
function dzReady(){const i=$('dzIn'),g=$('dzGo');if(i&&g)g.disabled=i.value.trim().toUpperCase()!==i.dataset.word}
function loadDemo(){
  if(hasData())return toast('Demo tasks can only be added to an empty Windaday');
  // Windaday is empty (no tasks anywhere), so the demo replaces the empty spaces and lists: exactly 2 spaces, 1 list each. Undo brings them back.
  const d=demoSet();
  commit(()=>{S.spaces=d.spaces;S.lists=d.lists;S.tasks=d.tasks;S.space=null;S.list='all';S.demoOn=true},'Demo tasks added');
  drawSettings();
}
function resetAll(){
  const keep={lastBackup:S.lastBackup,syncedUser:S.syncedUser,syncV:S.syncV,tomb:S.tomb,nid:S.nid};
  S.tasks=[];S.arch=[];S.habits=[];S.hchains=[];S.goals=[];S.kpis=[];S.okrs=[];S.wins=[];S.routines=[];S.blocks=[];S.journal=[];S.vision=[];S.lens={};
  const sp={id:'s'+newId(),name:'Personal',c:'#9C95FF',e:'🌱',autoSet:true};
  S.spaces=[sp];S.lists=[{id:'l'+newId(),name:'General',c:'#9C95FF',space:sp.id}];
  S.cfg=JSON.parse(JSON.stringify(DEF_CFG));S.focusLog={};S.resetAt=Date.now();
  S.space=null;S.list='all';S.stage='today';S.sideCollapsed=false;S.onboarded=false;
  Object.assign(S,keep);dzOpen=null;
  applySettings();save();render();try{applySide()}catch(e){}
  closeSettings();toast('Windaday is reset. Fresh start!');
  setTimeout(()=>{try{openIntro(false)}catch(e){}},400);
}
$('setIn').addEventListener('input',e=>{if(e.target.id==='dzIn')dzReady()});
$('setIn').addEventListener('keydown',e=>{if(e.target.id==='dzIn'&&e.key==='Enter'&&!$('dzGo').disabled)$('dzGo').click()});

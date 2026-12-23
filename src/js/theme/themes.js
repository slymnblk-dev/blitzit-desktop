/* ---------- the look: Sand in light mode, Ember in dark mode ----------
   The app follows Auto/Light/Dark; these colours sit on top of the base tokens in whichever mode is showing. */
(function themeCSS(){
  const tok=v=>Object.entries(v).map(([k,x])=>`--${k}:${x}`).join(';');
  const sand={bg:'#F1EBE1',side:'#EAE2D5',surface:'#FCFAF6',surface2:'#E8E0D3',line:'rgba(74,52,28,.10)',text:'#1F1A15',muted:'#6B6156',backlog:'#6459DE',week:'#D4840A',today:'#E2432D',done:'#13906A'};
  const ember={bg:'#14110F',side:'#110E0C',surface:'#201B17',surface2:'#2B2520',line:'rgba(255,232,205,.07)',text:'#F3ECE2',muted:'#9A8E81',backlog:'#A39BFF',week:'#F5B04E',today:'#FF6249',done:'#3DD09A'};
  const s=document.createElement('style');s.id='themeCSS';
  s.textContent=`:root[data-theme="light"][data-lt="sand"]{${tok(sand)}}@media (prefers-color-scheme: light){:root:not([data-theme="dark"])[data-lt="sand"]{${tok(sand)}}}`
    +`:root[data-theme="dark"][data-dt="ember"]{${tok(ember)}}@media (prefers-color-scheme: dark){:root:not([data-theme="light"])[data-dt="ember"]{${tok(ember)}}}`;
  document.head.appendChild(s);
})();
const modeNow=()=>root.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
function themeApply(){root.dataset.lt='sand';root.dataset.dt='ember';themeMeta()}
/* phone status bar / browser bar follow the look */
function themeMeta(){
  const bg=getComputedStyle(root).getPropertyValue('--bg').trim();if(!bg)return;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content',bg));
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>setTimeout(themeMeta,0));

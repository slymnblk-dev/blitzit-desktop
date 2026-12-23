/* ---------- the look: Sand in light mode, Graphite in dark mode ----------
   The app follows Auto/Light/Dark; these colours sit on top of the base tokens in whichever mode is showing. */
(function themeCSS(){
  const tok=v=>Object.entries(v).map(([k,x])=>`--${k}:${x}`).join(';');
  const sand={bg:'#F1EBE1',side:'#EAE2D5',surface:'#FCFAF6',surface2:'#E8E0D3',line:'rgba(74,52,28,.10)',text:'#1F1A15',muted:'#6B6156',backlog:'#6459DE',week:'#D4840A',today:'#E2432D',done:'#13906A'};
  const graphite={bg:'#0E0F12',side:'#121418',surface:'#181A1F',surface2:'#22252B',line:'rgba(255,255,255,.075)',text:'#F4F4F5',muted:'#A1A1AA',backlog:'#A99BFF',week:'#FFB86B',today:'#FF6249',done:'#4ADE80'};
  const s=document.createElement('style');s.id='themeCSS';
  s.textContent=`:root[data-theme="light"][data-lt="sand"]{${tok(sand)}}@media (prefers-color-scheme: light){:root:not([data-theme="dark"])[data-lt="sand"]{${tok(sand)}}}`
    +`:root[data-theme="dark"][data-dt="graphite"]{${tok(graphite)}}@media (prefers-color-scheme: dark){:root:not([data-theme="light"])[data-dt="graphite"]{${tok(graphite)}}}`;
  document.head.appendChild(s);
})();
const modeNow=()=>root.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
function themeApply(){root.dataset.lt='sand';root.dataset.dt='graphite';themeMeta()}
/* phone status bar / browser bar follow the look */
function themeMeta(){
  const bg=getComputedStyle(root).getPropertyValue('--bg').trim();if(!bg)return;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content',bg));
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>setTimeout(themeMeta,0));

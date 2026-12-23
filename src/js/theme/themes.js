/* ---------- the look: Graphite, dark only ----------
   These colours sit on top of the base tokens. */
(function themeCSS(){
  const tok=v=>Object.entries(v).map(([k,x])=>`--${k}:${x}`).join(';');
  const graphite={bg:'#0E0F12',side:'#121418',surface:'#181A1F',surface2:'#22252B',line:'rgba(255,255,255,.075)',text:'#F4F4F5',muted:'#A1A1AA',backlog:'#A99BFF',week:'#FFB86B',today:'#FF6249',done:'#4ADE80'};
  const s=document.createElement('style');s.id='themeCSS';
  s.textContent=`:root[data-dt="graphite"]:root{${tok(graphite)}}`;
  document.head.appendChild(s);
})();
function themeApply(){root.dataset.dt='graphite';themeMeta()}
/* phone status bar / browser bar follow the look */
function themeMeta(){
  const bg=getComputedStyle(root).getPropertyValue('--bg').trim();if(!bg)return;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content',bg));
}

(function(){
var S=window.SONGS, app=document.getElementById('app'), pills=document.getElementById('pills'), root=document.documentElement;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function bySlug(h){for(var i=0;i<S.length;i++)if(S[i].slug===h)return i;return -1}
function renderPills(cur){
  pills.innerHTML=S.map(function(s,i){return '<a class="pill" href="#'+s.slug+'"'+(i===cur?' aria-current="page"':'')+'>'+esc(s.short)+(s.medley?' <span aria-hidden="true">→</span> '+esc(s.medley):'')+'</a>'}).join('');
  var a=pills.querySelector('[aria-current]'); if(a&&a.scrollIntoView)a.scrollIntoView({inline:'center',block:'nearest'});
}
function home(){
  document.title='Sojourners Christmas Sing-Along · Dec 12, 2026';
  renderPills(-1);
  app.innerHTML='<div class="hero"><div class="kicker">✦ Sojourners Sunday School · Dec 12, 2026 ✦</div><h1>Christmas Party<br>Sing-Along</h1><div class="band-pill"><span aria-hidden="true">🎸</span><span>Live music by <strong>SoJourney</strong> <em>(yes, really)</em></span></div><p>Pick a song and sing with us!</p></div><div class="list">'+
  S.map(function(s,i){return '<a class="song-card" href="#'+s.slug+'"><div class="n">Song '+(i+1)+'</div><h2>'+esc(s.display)+'</h2><span class="a">'+esc(s.artist)+(s.medley?' → Sovereign Grace Music':'')+'</span></a>'}).join('')+
  '</div><footer class="foot">Sojourners Christmas Party · 12-12-26 · Featuring “SoJourney”</footer>';
  window.scrollTo(0,0);
}
function song(i){
  var s=S[i]; document.title=s.display+' · Sojourners Sing-Along'; renderPills(i);
  var h='<div class="song-head"><h1>'+esc(s.short)+'</h1><div class="by">'+esc(s.artist)+'</div></div>';
  s.sections.forEach(function(x){
    if(x.divider){h+='<div class="divider"><div class="rule">'+esc(x.divider)+'</div><small>Into “'+esc(x.next)+'”</small></div>';return}
    if(x.title){h+='<div class="next-title"><h2>'+esc(x.title)+'</h2><div>'+esc(x.artist)+'</div></div>';return}
    h+='<section class="sec'+(x.cue?' cappella':'')+'"><h3>'+esc(x.name)+'</h3>';
    if(x.cue)h+='<div class="cue"><span aria-hidden="true">🎶</span><span>'+esc(x.cue)+'</span></div>';
    x.lines.forEach(function(l,k){
      var slow=x.slowingFrom!=null&&k>=x.slowingFrom;
      h+='<p'+(slow?' class="slow"':'')+'>'+esc(l)+'</p>';
    });
    h+='</section>';
  });
  var p=S[i-1],n=S[i+1];
  h+='<div class="nav2">'+(p?'<a href="#'+p.slug+'">← '+esc(p.short)+'</a>':'<a class="empty">.</a>')+(n?'<a href="#'+n.slug+'">'+esc(n.short)+' →</a>':'<a href="#">All songs</a>')+'</div>';
  h+='<footer class="foot">Sojourners Christmas Party · 12-12-26 · Live music by SoJourney</footer>';
  app.innerHTML=h; window.scrollTo(0,0);
}
function route(){var h=decodeURIComponent(location.hash.replace(/^#\/?/,''));var i=bySlug(h);i<0?home():song(i)}
window.addEventListener('hashchange',route); route();
function toast(m){var t=document.getElementById('toast');t.textContent=m;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(function(){t.classList.remove('show')},1800)}
// text size
function size(){return parseInt(getComputedStyle(root).getPropertyValue('--fs'))||24}
function setSize(v){v=Math.max(16,Math.min(48,v));root.style.setProperty('--fs',v+'px');try{localStorage.setItem('sa-size',v)}catch(e){}}
document.getElementById('bigger').onclick=function(){setSize(size()+3)};
document.getElementById('smaller').onclick=function(){setSize(size()-3)};
// theme
document.getElementById('theme').onclick=function(){var t=root.dataset.theme==='light'?'dark':'light';root.dataset.theme=t;try{localStorage.setItem('sa-theme',t)}catch(e){}
  var m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='light'?'#fbf6ea':'#0f1420'};
// share
document.getElementById('share').onclick=function(){
  var url=location.href, title=document.title;
  if(navigator.share){navigator.share({title:title,url:url}).catch(function(){})}
  else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){toast('Link copied')},function(){prompt('Copy this link',url)})}
  else prompt('Copy this link',url);
};
})();

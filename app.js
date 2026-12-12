(function(){
var S=window.SONGS, app=document.getElementById('app'), pills=document.getElementById('pills'), root=document.documentElement;
var wakeLock=null, prevThemeColor=null, motionOn=false, rafId=null, targetTilt=0, curTilt=0, velTilt=0, swayOffset=0;
var isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function bySlug(h){for(var i=0;i<S.length;i++)if(S[i].slug===h)return i;return -1}
function renderPills(cur){
  pills.innerHTML=S.map(function(s,i){return '<a class="pill" href="#'+s.slug+'"'+(i===cur?' aria-current="page"':'')+'>'+esc(s.short)+(s.medley?' <span aria-hidden="true">→</span> '+esc(s.medley):'')+'</a>'}).join('');
  var a=pills.querySelector('[aria-current]'); if(a&&a.scrollIntoView)a.scrollIntoView({inline:'center',block:'nearest'});
}
function ensureCandleOverlay(){
  var el=document.getElementById('candle-overlay');
  if(el)return el;
  el=document.createElement('div');
  el.id='candle-overlay';
  el.className='candle-overlay';
  el.setAttribute('role','dialog');
  el.setAttribute('aria-modal','true');
  el.setAttribute('aria-label','Candlelight mode. Tap anywhere to return to lyrics.');
  el.innerHTML=
    '<div class="candle-stage" aria-hidden="true">'+
      '<div class="candle-halo" id="candle-halo"></div>'+
      '<div class="flame-tilt" id="flame-tilt">'+
        '<div class="flame-wrap">'+
          '<div class="flame-outer"></div>'+
          '<div class="flame-mid"></div>'+
          '<div class="flame-core"></div>'+
          '<div class="flame-blue"></div>'+
        '</div>'+
      '</div>'+
      '<div class="wick"></div>'+
      '<div class="wax"></div>'+
    '</div>'+
    '<div class="candle-hint">Tap anywhere to return to lyrics</div>';
  el.addEventListener('click',closeCandle);
  document.body.appendChild(el);
  return el;
}
function onMotion(e){
  var g=e.accelerationIncludingGravity;
  if(!g||g.x==null||g.y==null)return;
  var sign=isIOS?-1:1;
  var ux=g.x*sign, uy=g.y*sign;
  var deg=Math.atan2(ux,Math.max(2.2,Math.abs(uy)))*(180/Math.PI);
  if(deg>48)deg=48; else if(deg<-48)deg=-48;
  var lin=e.acceleration;
  var breeze=(lin&&lin.x!=null)?Math.max(-14,Math.min(14,lin.x*sign*2.8)):0;
  targetTilt=deg+breeze;
}
function tickFlame(){
  var ft=document.getElementById('flame-tilt');
  var halo=document.getElementById('candle-halo');
  if(ft){
    var force=(targetTilt-curTilt)*0.14;
    velTilt=(velTilt+force)*0.72;
    curTilt+=velTilt;
    var skew=-curTilt*0.18;
    var stretch=1+Math.min(0.12,Math.abs(curTilt)*0.0022);
    ft.style.transform='rotate('+curTilt.toFixed(2)+'deg) skewX('+skew.toFixed(2)+'deg) scaleY('+stretch.toFixed(3)+')';
    if(halo){
      var hx=Math.sin(curTilt*Math.PI/180)*42;
      halo.style.marginLeft=hx.toFixed(1)+'px';
    }
  }
  rafId=requestAnimationFrame(tickFlame);
}
function startMotion(){
  if(motionOn)return;
  var attach=function(){
    if(motionOn)return;
    motionOn=true;
    window.addEventListener('devicemotion',onMotion,true);
    if(!rafId)rafId=requestAnimationFrame(tickFlame);
  };
  if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){
    DeviceMotionEvent.requestPermission().then(function(res){if(res==='granted')attach()}).catch(function(){});
  }else if(typeof DeviceMotionEvent!=='undefined'){
    attach();
  }
}
function stopMotion(){
  if(motionOn){window.removeEventListener('devicemotion',onMotion,true);motionOn=false}
  if(rafId){cancelAnimationFrame(rafId);rafId=null}
  targetTilt=0;curTilt=0;velTilt=0;
  var ft=document.getElementById('flame-tilt');
  if(ft)ft.style.transform='';
  var halo=document.getElementById('candle-halo');
  if(halo)halo.style.marginLeft='';
}
function openCandle(){
  var el=ensureCandleOverlay();
  el.classList.add('open');
  el.classList.remove('hint-fade');
  clearTimeout(openCandle._t);
  openCandle._t=setTimeout(function(){el.classList.add('hint-fade')},3200);
  var m=document.querySelector('meta[name=theme-color]');
  if(m){prevThemeColor=m.content;m.content='#000000'}
  startMotion();
  if(screen.orientation&&screen.orientation.lock){
    screen.orientation.lock('portrait').catch(function(){});
  }
  if(navigator.wakeLock&&navigator.wakeLock.request){
    navigator.wakeLock.request('screen').then(function(l){wakeLock=l}).catch(function(){});
  }
}
function closeCandle(){
  var el=document.getElementById('candle-overlay');
  if(!el||!el.classList.contains('open'))return;
  el.classList.remove('open','hint-fade');
  clearTimeout(openCandle._t);
  stopMotion();
  if(screen.orientation&&screen.orientation.unlock){
    try{screen.orientation.unlock()}catch(e){}
  }
  var m=document.querySelector('meta[name=theme-color]');
  if(m&&prevThemeColor){m.content=prevThemeColor;prevThemeColor=null}
  if(wakeLock){try{wakeLock.release()}catch(e){}wakeLock=null}
}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeCandle()});
document.addEventListener('visibilitychange',function(){
  var el=document.getElementById('candle-overlay');
  if(document.visibilityState==='visible'&&el&&el.classList.contains('open')&&navigator.wakeLock&&navigator.wakeLock.request){
    navigator.wakeLock.request('screen').then(function(l){wakeLock=l}).catch(function(){});
  }
});
function home(){
  closeCandle();
  document.title='Sojourners Christmas Sing-Along · Dec 12, 2026';
  renderPills(-1);
  app.innerHTML='<div class="hero"><div class="kicker">✦ Sojourners · Dec 12, 2026 ✦</div><h1>Christmas Party<br>Sing-Along</h1><div class="band-pill"><span aria-hidden="true">🎸</span><span>Live music by <strong>SoJourney</strong> <em>(yes, really)</em></span></div><p>Pick a song and sing with us!</p></div><div class="list">'+
  S.map(function(s,i){return '<a class="song-card" href="#'+s.slug+'"><div class="n">Song '+(i+1)+'</div><h2>'+esc(s.display)+'</h2><span class="a">'+esc(s.artist)+(s.medley?' → Sovereign Grace Music':'')+'</span></a>'}).join('')+
  '</div><footer class="foot">Sojourners Christmas Party · 12-12-26 · Featuring “SoJourney”</footer>';
  window.scrollTo(0,0);
}
function song(i){
  closeCandle();
  var s=S[i]; document.title=s.display+' · Sojourners Sing-Along'; renderPills(i);
  var h='<div class="song-head"><h1>'+esc(s.short)+'</h1><div class="by">'+esc(s.artist)+'</div></div>';
  s.sections.forEach(function(x){
    if(x.divider){h+='<div class="divider"><div class="rule">'+esc(x.divider)+'</div><small>Into “'+esc(x.next)+'”</small></div>';return}
    if(x.title){h+='<div class="next-title"><h2>'+esc(x.title)+'</h2><div>'+esc(x.artist)+'</div></div>';return}
    h+='<section class="sec'+(x.cue?' cappella':'')+'"><h3>'+esc(x.name)+'</h3>';
    if(x.cue){
      h+='<div class="cue"><span aria-hidden="true">🎶</span><span>'+esc(x.cue)+'</span></div>';
      h+='<button type="button" class="candle-btn" id="candle-trigger"><span class="candle-ico" aria-hidden="true">🕯️</span><span>Light a Candle</span></button>';
    }
    x.lines.forEach(function(l,k){
      var slow=x.slowingFrom!=null&&k>=x.slowingFrom;
      h+='<p'+(slow?' class="slow"':'')+'>'+esc(l)+'</p>';
    });
    h+='</section>';
  });
  var p=S[i-1],n=S[i+1];
  h+='<div class="nav2">'+(p?'<a href="#'+p.slug+'">← '+esc(p.short)+'</a>':'<a class="empty">.</a>')+(n?'<a href="#'+n.slug+'">'+esc(n.short)+' →</a>':'<a href="#">All songs</a>')+'</div>';
  h+='<footer class="foot">Sojourners Christmas Party · 12-12-26 · Live music by SoJourney</footer>';
  app.innerHTML=h;
  var cb=document.getElementById('candle-trigger');
  if(cb)cb.addEventListener('click',openCandle);
  window.scrollTo(0,0);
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
// share (single top-bar button opens the Share Sing-Along dialog)
var SHARE_URL='https://pheelj.github.io/christmas-singalong/';
var qrModal=document.getElementById('qr-modal'), shareBtn=document.getElementById('share');
var qrClose=document.getElementById('qr-close'), qrDone=document.getElementById('qr-done'), qrCopy=document.getElementById('qr-copy'), qrSend=document.getElementById('qr-send');
var lastFocus=null;
function openQr(){if(!qrModal)return;lastFocus=document.activeElement;qrModal.hidden=false;if(qrClose)qrClose.focus()}
function closeQr(){if(!qrModal||qrModal.hidden)return;qrModal.hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus()}
if(shareBtn)shareBtn.onclick=openQr;
if(qrClose)qrClose.onclick=closeQr;
if(qrDone)qrDone.onclick=closeQr;
if(qrModal)qrModal.addEventListener('click',function(e){if(e.target===qrModal)closeQr()});
function copyLink(btn,done){
  function ok(){
    if(done)done();
    if(!btn)return;
    clearTimeout(btn._t);btn.textContent='Copied!';
    btn._t=setTimeout(function(){btn.textContent=btn._label},1800);
  }
  function fallback(){if(done)done();prompt('Copy this link',SHARE_URL)}
  if(btn&&!btn._label)btn._label=btn.textContent;
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(SHARE_URL).then(ok,fallback)}
  else fallback();
}
if(qrCopy)qrCopy.onclick=function(){copyLink(qrCopy)};
if(qrSend)qrSend.onclick=function(){
  if(navigator.share){
    navigator.share({title:'Sojourners Christmas Sing-Along',url:SHARE_URL}).catch(function(err){
      if(err&&err.name==='AbortError')return;
      copyLink(qrSend);
    });
  }else copyLink(qrSend);
};
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeQr()});
})();

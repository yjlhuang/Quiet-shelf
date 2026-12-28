/* 閱讀器：Reader.load(book) 換書、Reader.stop() 收聲音。翻頁和朗讀的寫法來自小書 demo。 */
const $=id=>document.getElementById(id);
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const Reader=(()=>{
const book=$('book'),prev=$('prev'),next=$('next'),count=$('count'),status=$('status');
let pages=[],sound=[],glossary={},fx,more,at=0,turn=null,raf=0,id=null;

/* 一頁一塊：封面的句子一句一行，內頁的句子接成一段 */
const both=(t,f)=>`<span class="zh">${f(t.zh)}</span><span class="en">${f(t.en)}</span>`;
const lines=(p,l)=>p.segments.map(s=>words(s[l])).join(p.type==='cover'?'<br>':l==='en'?' ':'');
/* 有互動版的書（JSON 寫 "play": 網址）：封面多兩個選擇，Aa 裡也能換過去 */
let play=null;
const ways=(a,b)=>`<div class="ways"><span role="button" tabindex="0" data-way="read">${a}</span><span role="button" tabindex="0" data-way="play">${b}</span></div>`;
const sheet=(p,soft)=>`<article class="page${p.type==='cover'?' cover':''}"><div class="art"${soft?` style="--soft:url('${safe(p.image.src.replace(/\.webp$/,'-soft.webp'))}')"`:''}><img src="${safe(p.image.src)}" alt="${safe(p.image.alt)}" draggable="false">${p.knock?`<div class="knock" aria-hidden="true">${p.knock.map(s=>`<img src="${safe(s)}" alt="" draggable="false">`).join('')}</div>`:''}${p.pulse?`<img class="pulse" style="--beat:${60/p.pulse.bpm}s;--beats:${p.pulse.beats}" src="${safe(p.pulse.image)}" alt="" aria-hidden="true" draggable="false">`:''}</div><div class="text">`
  +(p.heading?`<h2>${both(p.heading,safe)}</h2>`:'')
  +(p.segments?`<p class="zh"><span>${lines(p,'zh')}</span>${p.type==='cover'?'':'<b class="peek" role="button" tabindex="0">點一下看中文</b>'}</p><p class="en">${lines(p,'en')}</p>`:'')
  +(p.type==='cover'?play?ways('<b>小說版</b>翻頁讀故事','<b>AVG 版</b>你來選怎麼回嘴'):'<p class="hint">點右邊往後翻，點左邊往前翻</p>':'')
  +(p.credit?`<div class="credit">${safe(p.credit).replace(/\*([^*]+)\*/g,'<i>$1</i>')}${p.quote?`<i class="q">${safe(p.quote)}</i>`:''}${p.quoteZh?`<br>（${safe(p.quoteZh)}）`:''}</div>`:'')
  +'</div></article>';
function load(b,start=0){
  id=b.id;play=b.play||null;$('toplay').hidden=!play;glossary=b.glossary||{};sound=b.pages.map(p=>p.audio);
  book.classList.toggle('portrait',!!b.portrait);
  book.innerHTML=b.pages.map(p=>sheet(p,b.portrait)).join('')+'<svg id="fx" aria-hidden="true"></svg><span id="more" aria-hidden="true">下面還有 ↓</span>';
  pages=[...book.querySelectorAll('.page')];fx=$('fx');more=$('more');turn=null;down=null;
  status.textContent='';
  show(Math.min(start,pages.length-1));
}
/* 一頁一面：標準字級先用舒服的大小，圖片吃掉剩下的高度，放不下就把整本的字一起縮小一點，最小到 .82。
   還是放不下，或讀者把字放大，放不下的那幾頁（.tall）才可以輕微上下滑。分頁不變。 */
const SIZES=[1,1.22,1.45];let size=0;
function fit(){
  if(!pages.length||$('reader').hidden)return;
  const H=book.clientHeight,side=getComputedStyle(pages[0]).flexDirection==='row',texts=pages.map(p=>p.querySelector('.text'));
  const set=v=>book.style.setProperty('--fs',v.toFixed(2));
  let fs=document.body.dataset.lang==='both'?1.06:1.22;
  if(innerWidth>720&&innerHeight>720)fs*=1.2;
  for(;;fs-=.04){set(fs);if(Math.max(...texts.map(t=>t.offsetHeight))<=(side?H:H*.66)||fs<.83)break;}
  if(size)set(fs*SIZES[size]);
  texts.map(t=>t.offsetHeight>(side?H:H*.68)).forEach((tall,i)=>{pages[i].classList.toggle('tall',tall);if(!tall)pages[i].scrollTop=0;});
  // 字型晚到也會重排，開著的小卡要留著，重新擺好就好
  const w=word;if(w)w.offsetWidth?open(w):shut();rest();
}
/* 這一頁下面還有字的時候，提示一下 */
function rest(){const p=pages[at];if(p)more.classList.toggle('on',!turn&&p.scrollTop+p.clientHeight<p.scrollHeight-6);}

/* 難字小卡：跳在字的上面，上面放不下才放下面 */
const card=$('card'),desk=$('desk');let word=null;
function shut(){card.hidden=true;word?.classList.remove('on');word=null;}
function open(w){
  const g=glossary[w.dataset.w];shut();if(!g)return;
  word=w;w.classList.add('on');
  card.innerHTML=`<p><b>${safe(g.word)}</b> <i>${safe(g.pos)}</i></p><p>${safe(g.zh)}</p><p class="eg">${safe(g.example)}</p>`;
  card.hidden=false;
  const d=desk.getBoundingClientRect(),r=w.getBoundingClientRect(),W=card.offsetWidth,H=card.offsetHeight,up=r.top-d.top-H-10;
  card.style.left=Math.max(10,Math.min(d.width-W-10,r.left-d.left+r.width/2-W/2))+'px';
  card.style.top=(up>=4?up:Math.min(d.height-H-4,r.bottom-d.top+10))+'px';
}
card.onclick=shut;
/* 點到難字或「看中文」回傳 true，就不翻頁。小卡開著時，點別的地方先收起小卡 */
function tap(el){
  const w=el.closest?.('.word'),k=el.closest?.('.peek');
  const v=el.closest?.('[data-way]');
  if(w){w===word?shut():open(w);return true;}
  if(v){v.dataset.way==='play'?location.href=play:go(1);return true;}
  if(k){pages[at].classList.add('seen');return true;}
  if(word){shut();return true;}
  return false;
}
book.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.word,.peek,[data-way]')){e.preventDefault();tap(e.target);}});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(word)shut();else if(!$('panel').hidden)panel(false);else return;e.stopImmediatePropagation();},true);

function label(){prev.disabled=at===0;next.disabled=at===pages.length-1;count.textContent=at?at+' / '+(pages.length-1):'封面';}
function show(i){pages.forEach((p,n)=>{p.classList.toggle('on',n===i);p.style.clipPath=p.style.zIndex='';if(n!==i){p.scrollTop=0;p.classList.remove('seen');p.querySelector('.go')?.classList.remove('go');p.querySelector('.beat')?.classList.remove('beat');}});at=i;fx.innerHTML='';label();rest();
  // 前後兩頁的圖先解碼好，翻的時候才不會頓一下
  for(const n of[i+1,i-1])pages[n]?.querySelectorAll('img').forEach(m=>m.decode?.().catch(()=>{}));}

/* 會敲門的頁（JSON 有 knock）：翻頁停好後，門和大字震三下就停住，只播一次。有在朗讀就等敲門聲一起動。
   只動 transform，不要加模糊，手機才不會卡。關掉翻頁動畫或手機開了減少動態效果，就只看靜態圖 */
function knock(i){
  /* 心跳頁（JSON 有 pulse）：四邊的暗角跟著心跳縮放幾下就停，規則跟敲門一樣 */
  const h=flip&&!still&&pages[i].querySelector('.pulse');if(h){h.classList.remove('beat');void h.offsetWidth;h.classList.add('beat');h.onanimationend=()=>h.classList.remove('beat');return;}
  const a=flip&&!still&&pages[i].querySelector('.knock')?.parentNode;if(!a)return;
  a.classList.remove('go');void a.offsetWidth;a.classList.add('go');
  a.querySelector('.knock').onanimationend=e=>{if(e.animationName==='knock-end')a.classList.remove('go');};}

/* 紙張摺頁：角落 C 被拉到 P，摺線是 CP 的垂直平分線 */
function half(poly,f){const out=[];poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length],da=f(a),db=f(b);
  if(da<=0)out.push(a);if(da*db<0){const k=da/(da-db);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]);}});return out;}
const pts=a=>a.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ');
function limit(p,s,r){const dx=p[0]-s[0],dy=p[1]-s[1],d=Math.hypot(dx,dy);return d>r?[s[0]+dx*r/d,s[1]+dy*r/d]:p;}
function draw(){
  const {top,W,H,cy}=turn;let P=limit(limit(turn.P,[0,cy],W),[0,H-cy],Math.hypot(W,H));
  const C=[W,cy],len=Math.hypot(C[0]-P[0],C[1]-P[1]);
  if(len<1){top.style.clipPath='';fx.innerHTML='';return;}
  const n=[(C[0]-P[0])/len,(C[1]-P[1])/len],M=[(C[0]+P[0])/2,(C[1]+P[1])/2];
  const d=q=>(q[0]-M[0])*n[0]+(q[1]-M[1])*n[1],rect=[[0,0],[W,0],[W,H],[0,H]];
  const keep=half(rect,d),gone=half(rect,q=>-d(q)),flap=gone.map(q=>{const k=2*d(q);return[q[0]-k*n[0],q[1]-k*n[1]];});
  top.style.clipPath=keep.length?'polygon('+keep.map(q=>q[0]+'px '+q[1]+'px').join(',')+')':'polygon(0 0,0 0,0 0)';
  const prog=(W-P[0])/(2*W),fade=prog>.72?Math.max(0,1-(prog-.72)/.28):1;
  const sw=Math.min(90,len/4),g=(id,x,y,stops)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${M[0]}" y1="${M[1]}" x2="${x}" y2="${y}">${stops}</linearGradient>`;
  const stop=(o,c,a=1)=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`;
  fx.innerHTML='<defs>'+g('under',M[0]+n[0]*sw,M[1]+n[1]*sw,stop(0,'#000',.42)+stop(1,'#000',0))
    +g('curl',M[0]-n[0]*len/2,M[1]-n[1]*len/2,stop(0,'#a9ab9f')+stop(.07,'#d3d5c9')+stop(.2,'#f4f5ec')+stop(.5,'#dfe1d5')+stop(1,'#c9cbbe'))+'</defs>'
    +`<g opacity="${fade}"><polygon points="${pts(gone)}" fill="url(#under)"/><polygon points="${pts(flap)}" fill="url(#curl)" stroke="#fff" stroke-opacity=".5" style="filter:drop-shadow(0 2px 14px rgba(0,0,0,.45))"/></g>`;
}
function begin(dir,cornerY){
  const to=at+dir;if(to<0||to>=pages.length)return false;
  const top=pages[dir>0?at:to],under=pages[dir>0?to:at];
  under.classList.add('on');top.classList.add('on');under.style.zIndex=2;top.style.zIndex=3;
  const W=book.clientWidth,H=book.clientHeight,cy=cornerY<H/2?0:H;
  turn={dir,to,top,under,W,H,cy,P:[dir>0?W:-W,cy]};shut();rest();draw();return true;
}
function settle(commit){
  const {dir,W,cy,to,H}=turn,from=turn.P.slice();
  const goal=[(dir>0)===commit?-W:W,cy],dist=Math.abs(goal[0]-from[0])/(2*W);
  const dur=250+550*dist,t0=performance.now(),lift=(cy?-1:1)*Math.min(H*.2,W*.22)*dist;
  turn.end=commit?to:to-dir;
  if(commit){if(listening)cut();else hush();}
  const step=now=>{
    const k=dur?Math.max(0,Math.min(1,(now-t0)/dur)):1,e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    turn.P=[from[0]+(goal[0]-from[0])*e,from[1]+(goal[1]-from[1])*e+Math.sin(Math.PI*e)*lift];
    if(k<1){draw();raf=requestAnimationFrame(step);}else{const end=turn.end;turn=null;show(end);if(commit&&listening)later(end);else if(commit)knock(end);}
  };
  raf=requestAnimationFrame(step);
}
/* 關掉翻頁動畫時直接換頁。朗讀的節奏一樣：先安靜，停一下才念 */
let flip=!still;
function jump(dir){const to=at+dir;if(to<0||to>=pages.length)return;shut();if(listening)cut();else hush();show(to);if(listening)later(to);}
function go(dir,cornerY=1e9){if(turn)return;if(!flip)jump(dir);else if(begin(dir,cornerY))settle(true);}
prev.onclick=()=>go(-1);next.onclick=()=>go(1);
addEventListener('keydown',e=>{if($('reader').hidden)return;if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);
  const y={ArrowDown:60,ArrowUp:-60}[e.key];if(y&&!turn){pages[at].scrollTop+=y;rest();}});

/* 點左右半頁，或左右拖著翻；高的頁可以上下拖 */
let down=null;
const local=e=>{const r=book.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
book.addEventListener('pointerdown',e=>{if(turn||e.button)return;if(!$('panel').hidden){panel(false);return;}down={p:local(e),id:e.pointerId,drag:false,el:e.target,top:pages[at].scrollTop};book.setPointerCapture(e.pointerId);});
book.addEventListener('pointermove',e=>{
  if(!down||e.pointerId!==down.id)return;
  const q=local(e),dx=q[0]-down.p[0],dy=q[1]-down.p[1];
  if(!down.drag&&!down.pan&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)&&pages[at].classList.contains('tall'))down.pan=true;
  if(down.pan){const now=performance.now();down.v=(q[1]-(down.y??q[1]))/Math.max(1,now-(down.t??now));down.y=q[1];down.t=now;pages[at].scrollTop=down.top-dy;shut();rest();return;}
  if(!down.drag){
    if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy))return;
    if(flip&&!begin(dx<0?1:-1,down.p[1])){down=null;return;}down.drag=true;
  }
  if(!flip)return;
  turn.P=[(turn.dir>0?turn.W:-turn.W)+dx*2,turn.cy+dy];down.dx=dx;draw();
});
book.addEventListener('pointerup',e=>{
  if(!down||e.pointerId!==down.id)return;
  const q=local(e),d=down;down=null;
  if(d.drag&&!flip){const dx=q[0]-d.p[0];if(Math.abs(dx)>40)go(dx<0?1:-1);}
  else if(d.drag)settle((turn.dir>0?-d.dx:d.dx)>60);
  else if(d.pan)glide(performance.now()-d.t<60?d.v*16:0);
  else if(Math.hypot(q[0]-d.p[0],q[1]-d.p[1])<10&&!tap(d.el))go(q[0]<book.clientWidth/2?-1:1,q[1]);
});
book.addEventListener('wheel',e=>{if(turn||!pages[at].classList.contains('tall'))return;pages[at].scrollTop+=e.deltaY;shut();rest();},{passive:true});
book.addEventListener('pointercancel',()=>{if(down&&down.drag&&turn)settle(false);down=null;});
/* 放手後再滑一小段 */
function glide(v){const p=pages[at];if(still||Math.abs(v)<.5||turn||down||p!==pages[at])return;p.scrollTop-=v;rest();requestAnimationFrame(()=>glide(v*.93));}
let width=innerWidth;
addEventListener('resize',()=>{const same=innerWidth===width;width=innerWidth;if(turn&&(!same||turn.H!==book.clientHeight)){cancelAnimationFrame(raf);turn=null;down=null;show(at);}fit();});

/* 朗讀英文：按一次之後，翻到哪頁念到哪頁，按停止才結束。
   有錄好的聲音（p.audio）就放錄音，每台裝置聽起來都一樣；沒有才用裝置自己的聲音。
   翻頁時先安靜，頁面停好、過 PAUSE 毫秒才開始念。 */
const PAUSE=600,player=new Audio();
let tts=null,listening=false,speaking=false,run=0;
const synth=window.speechSynthesis,ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function mark(el){book.querySelectorAll('.reading').forEach(x=>x.classList.remove('reading'));if(el)el.classList.add('reading');}
function ui(){const b=$('say');b.setAttribute('aria-pressed',speaking);b.textContent=speaking?'停止':'念英文';}
function quiet(){speaking=false;mark();ui();}
function cut(){run++;if(!speaking)return;player.pause();if(tts)tts.stop().catch(()=>{});if(synth)synth.cancel();mark();}
function hush(){const was=speaking;cut();if(was)quiet();}
function later(i){const me=run;setTimeout(()=>{if(me===run&&listening&&!turn)read(i);},PAUSE);}
function read(i){
  const els=[...pages[i].querySelectorAll('p.en')],me=++run;status.textContent='';if(!els.length&&!sound[i]){quiet();return;}speaking=true;mark();ui();
  const done=()=>{if(me===run)quiet();};
  const fail=msg=>{if(me===run){listening=false;quiet();status.textContent=msg;}};
  if(sound[i]){
    player.src=sound[i];player.onended=done;mark(els[0]);
    player.play().then(()=>{if(me===run)knock(i);}).catch(()=>fail('聲音沒有載入成功，請再按一次。'));
  }else if(tts){
    const off=tts.onLine(({line})=>{if(me===run)mark(els[line]);});
    tts.speak(els.map(p=>({text:p.textContent.trim(),language:'en'})),{rate:.8})
      .then(done)
      .catch(err=>{if(err&&err.code==='stopped'){if(me===run){listening=false;quiet();}}else fail(err&&err.code==='not_granted'?'朗讀在權限設定裡被關掉了。':'朗讀沒有成功，請再按一次。');})
      .finally(off);
  }else if(synth){
    synth.cancel();
    const vs=synth.getVoices(),norm=v=>v.lang.replace('_','-');
    const voice=vs.find(v=>norm(v)==='en-GB')||vs.find(v=>norm(v).startsWith('en'));
    // iPhone、iPad 的語速刻度跟別人不一樣，.45 大約是別人的 .8（audio-studio 在 iPad 上校準過）
    els.forEach((p,n)=>{const u=new SpeechSynthesisUtterance(p.textContent.trim().replace(/\bMr\./g,'Mister'));u.lang='en-GB';u.rate=ios?.45:.8;if(voice)u.voice=voice;
      u.onstart=()=>{if(me===run)mark(p);};u.onend=()=>{if(n===els.length-1)done();};
      u.onerror=()=>fail('這台裝置念不出來，換個瀏覽器試試。');synth.speak(u);});
  }else fail('這個瀏覽器不支援朗讀。');
}
$('say').onclick=()=>{
  if(speaking){listening=false;hush();return;}
  listening=true;if(document.body.dataset.lang==='zh')lang('both');
  // 還在翻就按：直接翻到定位再念。iPhone 要在按下的當下就出聲，之後的頁才放得出來
  if(turn?.end!==undefined){cancelAnimationFrame(raf);const end=turn.end;turn=null;show(end);}
  read(at);
};
window.claude?.use?.('tts').then(t=>{tts=t;}).catch(()=>{});

function lang(l){document.body.dataset.lang=l;fit();document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));try{localStorage.setItem('lang',l)}catch(e){}}
document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(b.dataset.l==='zh'){listening=false;hush();}lang(b.dataset.l);});
/* Aa：字體大小、中文先藏起來、翻頁動畫 */
function panel(on){$('panel').hidden=!on;$('aa').setAttribute('aria-expanded',on);}
$('toplay').onclick=()=>{location.href=play;};
$('aa').onclick=()=>{shut();panel($('panel').hidden);};
const keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},sizes=document.querySelectorAll('[data-size]');
function resize(n){size=n;sizes.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.size===n));fit();}
function peek(on){document.body.dataset.peek=on;$('peek').setAttribute('aria-pressed',on);pages.forEach(p=>p.classList.remove('seen'));}
function flips(on){flip=on;document.querySelectorAll('[data-flip]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.flip==='on')===on));}
document.querySelectorAll('[data-flip]').forEach(b=>b.onclick=()=>{flips(b.dataset.flip==='on');keep('flip',b.dataset.flip);});
sizes.forEach(b=>b.onclick=()=>{resize(+b.dataset.size);keep('size',size);});
$('peek').onclick=()=>{const on=document.body.dataset.peek!=='true';peek(on);keep('peek',on);if(on&&document.body.dataset.lang==='zh')lang('both');};
try{resize(+localStorage.getItem('size')in SIZES?+localStorage.getItem('size'):0);peek(localStorage.getItem('peek')==='true')}catch(e){resize(0)}
try{const l=localStorage.getItem('lang');if(['both','zh','en'].includes(l))lang(l)}catch(e){}

// 沒選過的話，手機開了「減少動態效果」就先關掉
let saved=null;try{saved=localStorage.getItem('flip')}catch(e){}
flips(saved?saved==='on':!still);

document.fonts?.addEventListener?.('loadingdone',fit);
return{load,fit,stop(){shut();panel(false);listening=false;hush();cancelAnimationFrame(raf);turn=null;down=null;},state:()=>({id,at})};
})();

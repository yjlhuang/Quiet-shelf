/* 書架：手指滑過書會探頭，放開就拿起來、翻開。 */
const vh=()=>document.documentElement.style.setProperty('--vh',innerHeight+'px');vh();addEventListener('resize',vh);
Books.then(()=>{
const case_=document.querySelector('.case'),stage=$('stage'),hand=$('hand'),scrim=$('scrim'),back=$('back'),reader=$('reader'),room=$('room');
const TOP=3; // 上層放幾本，其他在下層
const ready=b=>b.pages.length>0;
const make=b=>{
  const e=document.createElement('div');e.className='bk'+(ready(b)?' ready':'');
  e.style.cssText=`--bg:${b.style.edge};--f:"${b.style.font}";--ct:${b.style.title};--halo:${b.style.halo};--fs:${Math.min(13,56/b.title.zh.length).toFixed(1)}`;
  const zh=safe(b.title.zh),en=safe(b.title.en);
  e.innerHTML=`<div class="rear"></div><div class="edge"></div>
  <div class="leafs">${ready(b)?`<q>${en}</q><span>${zh}</span>`:`<q>${safe(b.hook.en)}</q><span>${safe(b.hook.zh)}</span><em>這本還在寫</em>`}</div>
  <div class="flap"><div class="inside"></div><div class="front"><img src="${safe(b.cover)}" alt="" draggable="false">${b.style.titled?'':`<div><strong>${zh}</strong><i>${en}</i></div>`}</div></div>`;
  return e;
};
$('bulbs').innerHTML=[24,49,74,122,146,171,219,244,268,316,341,366].map(x=>{const m=[[0,2,49,30,98,6],[98,6,146,32,195,8],[195,8,244,32,292,6],[292,6,341,30,390,2]][x/97.6|0],t=(x-m[0])/(m[4]-m[0]),y=(1-t)**2*m[1]+2*t*(1-t)*m[3]+t*t*m[5];return`<circle cx="${x}" cy="${y+5}" r="15" fill="url(#lit)"/><ellipse cx="${x}" cy="${y+5}" rx="2.6" ry="3.8" fill="#fff3bd"/>`}).join('');
const slots=SHELF.map((b,n)=>{
  const s=document.createElement('button');s.className='slot'+(ready(b)?' ready':'');s.id='book-'+b.id;
  s.setAttribute('aria-label',`${b.title.zh} ${b.title.en}${ready(b)?'，可以讀':'，準備中'}`);
  const k=make(b);k.style.setProperty('--h',n<TOP?'calc(var(--H)*.8)':'calc(var(--H)*.72)');
  k.querySelector('.leafs').remove();k.querySelector('.inside').remove(); // 架上看不到裡面，不用畫
  const tag=document.createElement('span');tag.className='tag';tag.textContent=ready(b)?'先讀我':'準備中';
  s.append(k,tag);s.onclick=()=>take(n);$(n<TOP?'ledge0':'ledge1').append(s);return s;
});

/* 手指在封面上滑 */
let feel=null;
const under=e=>{const s=document.elementFromPoint(e.clientX,e.clientY)?.closest('.slot');return s||null;};
const touch=s=>{if(s===feel)return;feel?.classList.remove('touch');feel=s;s?.classList.add('touch');};
let held=false;
case_.addEventListener('pointerdown',e=>{if(e.button||!under(e))return;held=true;touch(under(e));});
addEventListener('pointermove',e=>{if(held)touch(under(e));});
addEventListener('pointerup',()=>{if(!held)return;held=false;const s=feel;touch(null);if(s)take(slots.indexOf(s));});
addEventListener('pointercancel',()=>{held=false;touch(null);});

let keys=false;addEventListener('keydown',()=>{keys=true;},true);addEventListener('pointerdown',()=>{keys=false;},true);
let busy=false,now=null; // now：拿在手上的書
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const run=(el,frames,duration,easing='cubic-bezier(.45,.05,.25,1)')=>{
  const a=el.animate(frames,{duration:still?1:duration,easing,fill:'forwards'});
  return a.finished.then(()=>{a.commitStyles?.();a.cancel();}).catch(()=>{});
};
const pose=(x,y,z,rx,ry,s)=>`translate3d(${x}px,${y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`;
function measure(n){
  const r=slots[n].getBoundingClientRect(),W=innerWidth,H=innerHeight;
  const h=Math.min(H*.68,W*.86/.7,640),d=h*.7,s=r.height/h,wide=W>d*2.1?d/2:0;
  const x=r.left+r.width/2-W/2,y=r.top+r.height/2-H*.47;
  return{h,shelf:pose(x,y,0,5,0,s),lift:pose(x*.9,y-r.height*.34,130,-9,6,s),
    show:pose(0,0,0,0,-20,1),open:pose(wide,0,0,0,0,1),near:pose(wide,0,240,0,0,1)};
}
async function take(n){
  if(busy||now)return;busy=true;
  const b=SHELF[n],el=make(b),m=measure(n),flap=el.querySelector('.flap');
  now={n,b,el,flap};
  el.style.setProperty('--h',m.h+'px');el.style.transform=m.shelf;
  scrim.style.background=ready(b)?'#151a29f2':'';
  stage.hidden=false;hand.replaceChildren(el);slots[n].classList.add('out');room.inert=true;
  run(scrim,[{opacity:0},{opacity:0,offset:.2},{opacity:1}],780);
  await run(el,[{transform:m.shelf,easing:'cubic-bezier(.2,.7,.4,1)'},{transform:m.lift,offset:.36,easing:'cubic-bezier(.4,0,.15,1)'},{transform:m.show}],780,'linear');
  if(!still)await wait(380);
  run(flap,[{transform:'rotateY(0deg)'},{transform:'rotateY(-176deg)'}],720);
  await run(el,[{transform:m.show},{transform:m.open}],720);
  if(ready(b)){
    reader.hidden=false;Reader.load(b);Reader.fit();
    run(el,[{transform:m.open},{transform:m.near}],420,'ease-in');
    await run(reader,[{opacity:0},{opacity:1}],420);reader.style.opacity='';
    reader.focus({preventScroll:true});
  }else{back.classList.add('on');stage.focus({preventScroll:true});}
  busy=false;
}
async function put(){
  if(busy||!now)return;busy=true;
  const {n,el,flap}=now,m=measure(n);
  back.classList.remove('on');el.style.setProperty('--h',m.h+'px');
  if(!reader.hidden){
    Reader.stop();
    run(el,[{transform:m.near},{transform:m.open}],350,'ease-out');
    await run(reader,[{opacity:1},{opacity:0}],350);reader.hidden=true;reader.style.opacity='';
  }
  run(flap,[{transform:'rotateY(-176deg)'},{transform:'rotateY(0deg)'}],420);
  await run(el,[{transform:m.open},{transform:m.show}],420);
  run(scrim,[{opacity:1},{opacity:0}],560);
  await run(el,[{transform:m.show},{transform:m.lift,offset:.62},{transform:m.shelf}],620);
  slots[n].classList.remove('out');stage.hidden=true;hand.replaceChildren();room.inert=false;
  if(keys)slots[n].focus({preventScroll:true});
  now=null;busy=false;
}
back.onclick=put;$('shut').onclick=put;scrim.onclick=put;hand.onclick=put;
addEventListener('keydown',e=>{if(e.key==='Escape')put();});
/* 轉方向時，拿在手上的書重新擺好 */
addEventListener('resize',()=>{if(!now||busy)return;const m=measure(now.n);now.el.style.setProperty('--h',m.h+'px');now.el.style.transform=reader.hidden?m.open:m.near;});

/* 頁面更新時回到剛剛讀的那頁 */
const restore=d=>{
  const n=SHELF.findIndex(b=>b.id===d?.id&&ready(b));if(n<0)return;
  const b=SHELF[n],el=make(b),m=measure(n),flap=el.querySelector('.flap');
  now={n,b,el,flap};el.style.setProperty('--h',m.h+'px');el.style.transform=m.near;flap.style.transform='rotateY(-176deg)';
  scrim.style.background='#151a29f2';scrim.style.opacity=1;stage.hidden=false;hand.replaceChildren(el);slots[n].classList.add('out');room.inert=true;
  reader.hidden=false;Reader.load(b,d.at);Reader.fit();
};
/* 網址加 ?book=書的id 直接翻開那本，AVG 版的「看小說版」會用到。翻開後把網址改回來，重新整理才會回到書架 */
const want=new URLSearchParams(location.search).get('book');
if(want){history.replaceState(null,'',location.pathname);restore({id:want,at:0});}
window.claude?.hot?.snapshot?.(()=>reader.hidden?{}:Reader.state());
window.claude?.hot?.ready?window.claude.hot.ready(restore):restore(window.claude?.hot?.data);
}).catch(e=>{
  console.error(e);
  document.querySelector('#room header p').textContent='書沒有載入成功，重新整理一次試試。';
});

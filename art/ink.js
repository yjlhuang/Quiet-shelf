/* 鋼筆交叉線素描的工具，給《告密的心》用。
   每個形狀同時畫三份：t 是明暗（白到黑）、i 是線的方向和區塊、l 是輪廓線。
   hatch 讀前兩份，順著方向一筆一筆補線：越暗疊越多層，所以陰影全是線，沒有灰色。
   chaos 是線亂的程度，0 很整齊，1 整個失控。 */
module.exports=({R})=>{
const PAPER='#f3ecdb',K='#1c1a1e',BLUE='#86b9c9',RED='#c5281d';
let defs='',n=0,id=0,size=1;
/* 小小的臉要用細線：fine(.6, () => 臉)，線距變成 0.6 倍 */
const fine=(k,f)=>{const o=size;size=k;const a=f();size=o;return a};
const f1=v=>v.toFixed(1),dir={x:'x1="0" y1="0" x2="1" y2="0"',y:'x1="0" y1="0" x2="0" y2="1"',d:'x1="0" y1="0" x2="1" y2="1"',u:'x1="0" y1="1" x2="1" y2="0"'};
const grad=(a,b,d)=>{const g='g'+(++n);defs+=`<linearGradient id="${g}" ${dir[d||'x']}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;return`url(#${g})`};
const gray=t=>{const v=Math.round(255*(1-t));return`rgb(${v},${v},${v})`};
const ang=a=>Math.round((((a%180)+180)%180)/180*255);
const put=(...a)=>{const o={t:'',i:'',l:''};a.flat(9).forEach(s=>{if(s){o.t+=s.t;o.i+=s.i;o.l+=s.l}});return o};
/* 形狀：t 明暗 0–1 或 [起, 迄, 方向]，a 線的角度或 [起, 迄, 方向]，w 輪廓粗細，f 底色 */
const sh=(d,{t=0,a=45,w=1.3,f=PAPER,c=K}={})=>{id=id%250+1;const g=id+','+Math.round(size*200);if(f===PAPER&&(Array.isArray(t)?Math.min(t[0],t[1]):t)>=.88)f='#454146';
  return{t:`<path d="${d}" fill="${Array.isArray(t)?grad(gray(t[0]),gray(t[1]),t[2]):gray(t)}"/>`,
    i:`<path d="${d}" fill="${Array.isArray(a)?grad(`rgb(${ang(a[0])},${g})`,`rgb(${ang(a[1])},${g})`,a[2]):`rgb(${ang(a)},${g})`}"/>`,
    l:`<path d="${d}" fill="${f}" ${w?`stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`:''}/>`}};
/* 只有線 */
const ln=(d,w=1.3,c=K)=>({t:'',i:'',l:`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`});
/* 只有實心的顏色，不補線 */
const solid=(d,c=K)=>({t:`<path d="${d}" fill="#fff"/>`,i:'',l:`<path d="${d}" fill="${c}"/>`});
/* 只加陰影或打亮（k 負的是打亮），b 是邊緣多柔 */
const shade=(d,k,b=0)=>({t:`<path d="${d}" fill="${k<0?'#fff':'#000'}" opacity="${Math.abs(k)}" ${b?`filter="url(#b${b})"`:''}/>`,i:'',l:''});
const G=(x,y,s,a,r=0,f=1)=>{const o=put(a),g=`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s*f} ${s})">`;return{t:g+o.t+'</g>',i:g+o.i+'</g>',l:g+o.l+'</g>'}};
const oval=(x,y,r,q=r)=>`M${x-r} ${y} A${r} ${q} 0 1 1 ${x+r} ${y} A${r} ${q} 0 1 1 ${x-r} ${y}Z`;
const smooth=(p,k=8)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let j=0;j<k;j++){const t=j/k,z=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t);o.push([z(0),z(1),z(2)])}}o.push(p.at(-1));return o};
/* 管子：手指、手臂。點是 [x, y, 半徑]，兩端圓的；flat:1 起點是平的，給手指用 */
const tubeD=(p,flat)=>{const s=smooth(p),l=[],r=[];s.forEach((q,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],h=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2;l.push([q[0]+q[2]*Math.cos(h),q[1]+q[2]*Math.sin(h)]);r.push([q[0]-q[2]*Math.cos(h),q[1]-q[2]*Math.sin(h)])});
  const e=s.at(-1),b=s.at(-2),h=Math.atan2(e[1]-b[1],e[0]-b[0]),tip=[1,2,3,4,5].map(i=>{const a=h+Math.PI/2-i*Math.PI/6;return[e[0]+e[2]*Math.cos(a),e[1]+e[2]*Math.sin(a)]});
  const o=s[0],o2=s[1],g=Math.atan2(o2[1]-o[1],o2[0]-o[0]),cap=[1,2,3,4,5].map(i=>{const a=g-Math.PI/2-i*Math.PI/6;return[o[0]+o[2]*Math.cos(a),o[1]+o[2]*Math.sin(a)]});
  return'M'+[...l,...tip,...r.reverse(),...(flat?[]:cap)].map(q=>f1(q[0])+' '+f1(q[1])).join('L')+'Z'};
const tube=(p,o={})=>sh(tubeD(p,o.flat),o);

const Z=3,W=400*Z,H=300*Z;
const svg=(a,x='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300" ${x}><defs>${defs}${[2,5,10,20].map(b=>`<filter id="b${b}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('')}
<filter id="pen" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="pen2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter></defs>${a}</svg>`;

const LAYERS=[[0,.1,7.2],[56,.34,7],[-34,.54,6.6],[90,.72,6],[22,.86,4.6]];
const hatch=(tone,map,chaos)=>{let out='';
  const T=(x,y)=>1-tone[((y|0)*W+(x|0))]/255,at=(x,y)=>((y|0)*W+(x|0))*3;
  for(const[off,th,gap0]of LAYERS){const cell=9,cw=Math.ceil(W/cell)+2,grid=new Map(),key=(x,y)=>((y/cell|0)+1)*cw+(x/cell|0)+1;
    const near=(x,y,d,me)=>{const k=key(x,y);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const g=grid.get(k+j*cw+i);if(g)for(const q of g)if(q[2]!==me&&(q[0]-x)**2+(q[1]-y)**2<d*d)return true}return false};
    let me=0;const step=4;
    for(let sy=0;sy<H;sy+=5)for(let sx=0;sx<W;sx+=5){const x0=sx+R(5),y0=sy+R(5);if(x0>=W||y0>=H)continue;
      const d0=T(x0,y0);if(d0<th+R(-.03,.03))continue;const reg=map[at(x0,y0)+1];if(!reg)continue;const k0=map[at(x0,y0)+2]/200,gap=gap0*(1.25-.5*d0)*k0;if(near(x0,y0,gap,-1))continue;
      me++;const tilt=(R(-2,2)+R(-34,34)*chaos*chaos)*Math.PI/180,bow=R(-.0016,.0016)*(1+chaos*4),len=R(80,230),pts=[[x0,y0]];
      for(const s of[1,-1]){let x=x0,y=y0,l=0,over=0;while(l<len/2){const a=(map[at(x,y)]/255*180+off)*Math.PI/180+tilt+bow*l*s;x+=Math.cos(a)*step*s;y+=Math.sin(a)*step*s;l+=step;
          if(x<0||y<0||x>=W||y>=H||near(x,y,gap*.76,me))break;
          if(map[at(x,y)+1]!==reg||T(x,y)<th-.03){if(over++>=chaos*2.5)break}
          s>0?pts.push([x,y]):pts.unshift([x,y])}}
      if(pts.length<3)continue;
      pts.forEach(p=>{const k=key(p[0],p[1]);(grid.get(k)||grid.set(k,[]).get(k)).push([p[0],p[1],me])});
      // 一筆：中間粗、兩頭尖
      const w=(.72+1.0*Math.max(0,d0-.25))*R(.8,1.15)*Math.sqrt(k0),m=pts.length-1,A=[],B=[];
      pts.forEach((p,i)=>{const q=pts[Math.min(m,i+1)],o=pts[Math.max(0,i-1)],h=Math.atan2(q[1]-o[1],q[0]-o[0])+Math.PI/2,r=w*(.3+.7*Math.min(1,Math.sin(Math.PI*(i+.4)/(m+.8))*1.5));A.push(f1(p[0]+r*Math.cos(h))+' '+f1(p[1]+r*Math.sin(h)));B.unshift(f1(p[0]-r*Math.cos(h))+' '+f1(p[1]-r*Math.sin(h)))});
      out+='M'+A.join('L')+'L'+B.join('L')+'Z'}}
  return out};
/* 畫一張：先拍明暗和方向，算完線再合起來。over 是最後疊在最上面的東西 */
const draw=async(pg,sharp,scene,{chaos=.15,over=''}={})=>{
  const shot=async a=>{await pg.setContent(`<style>*{margin:0}svg{display:block}</style>${a}`);return pg.screenshot({clip:{x:0,y:0,width:400,height:300}})};
  const tone=await sharp(await shot(svg('<rect width="400" height="300" fill="#fff"/>'+scene.t))).removeAlpha().greyscale().raw().toBuffer();
  const map=await sharp(await shot(svg('<rect width="400" height="300" fill="#000"/>'+scene.i,'shape-rendering="crispEdges"'))).removeAlpha().raw().toBuffer();
  const h=hatch(tone,map,chaos);
  return shot(svg(`<rect width="400" height="300" fill="${PAPER}"/><g filter="url(#pen)">${scene.l}</g><path transform="scale(${1/Z})" d="${h}" fill="${K}"/><g filter="url(#pen2)" opacity=".38" style="mix-blend-mode:multiply">${scene.l}</g>${over}`))};
/* 心跳頁的暗角：只有四邊有線，中間透明 */
const vignette=async(pg,sharp)=>{const r=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x-W/2)/(W/2),(y-H/2)/(H/2));r.push(255*(1-Math.min(1,Math.max(0,(d-.62)/.42))))}
  const map=Buffer.alloc(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*3,a=(Math.atan2(y-H/2,x-W/2)*180/Math.PI+90+360)%180;map[i]=a/180*255;map[i+1]=1;map[i+2]=200}
  const g=`<radialGradient id="v"><stop offset=".62" stop-color="${K}" stop-opacity="0"/><stop offset="1" stop-color="${K}" stop-opacity=".62"/></radialGradient>`;
  await pg.setContent(`<style>*{margin:0}html{background:transparent}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs>${g}</defs><ellipse cx="200" cy="150" rx="284" ry="213" fill="url(#v)"/><path transform="scale(${1/Z})" d="${hatch(Buffer.from(r),map,.3)}" fill="${K}"/></svg>`);
  return sharp(await pg.screenshot({clip:{x:0,y:0,width:400,height:300},omitBackground:true})).resize(800).png().toBuffer()};
const reset=()=>{defs='';n=0;id=0};
return{PAPER,K,BLUE,RED,put,sh,ln,solid,shade,G,oval,tube,tubeD,smooth,fine,draw,vignette,reset,Z}};

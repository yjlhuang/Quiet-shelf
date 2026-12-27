/* 木刻版畫的工具：黑、米白、紅三色，跟《猴爪》封面同一套。
   tube 是一條兩端粗細不同的管子，手指、手臂、猴爪都用它；cut 是一刀刻痕，中間寬、兩頭尖。 */
module.exports=({R,N})=>{
const K='#1a1714',I='#ecdcb6',E='#c33a25';
const f1=v=>v.toFixed(1);
const P=(d,f=K,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const O=(d,f=I,w=3,c=K)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const S=(d,w=2,c=K)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C=(x,y,r,f=K,ry=r,w=0,c=K)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${f}" ${w?`stroke="${c}" stroke-width="${w}"`:''}/>`;
const G=(x,y,s,a,r=0,f=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s*f} ${s})">${a}</g>`;
/* 一刀：從 (x,y) 刻到 (X,Y)，w 是最寬的地方，b 是彎多少 */
const cutD=(x,y,X,Y,w=2,b=0)=>{const l=Math.hypot(X-x,Y-y)||1,n=[-(Y-y)/l,(X-x)/l],m=[x+(X-x)*.45,y+(Y-y)*.45],q=k=>f1(m[0]+n[0]*k)+' '+f1(m[1]+n[1]*k);return`M${f1(x)} ${f1(y)} Q${q(b*2+w)} ${f1(X)} ${f1(Y)} Q${q(b*2-w)} ${f1(x)} ${f1(y)}Z`};
const cut=(x,y,X,Y,w=2,b=0,c=I)=>P(cutD(x,y,X,Y,w,b),c);
/* 一排刻痕：從線段 a 走到線段 b，n 刀 */
const comb=(a,b,n,w=2,bend=0,c=I,j=.12)=>P(N(n,i=>{const t=n>1?i/(n-1):0,m=(p,q)=>p+(q-p)*t,k=1+R(-j,j),x=m(a[0],b[0]),y=m(a[1],b[1]),X=m(a[2],b[2]),Y=m(a[3],b[3]);return cutD(x,y,x+(X-x)*k,y+(Y-y)*k,w*(1+R(-.25,.25)),bend)}),c);
/* 從一點往外射的刻痕 */
const rays=(cx,cy,n,r1,r2,w,c=I,j=.15)=>P(N(n,i=>{const a=(i+R(-j,j))/n*Math.PI*2,r=r1*(1+R(-.08,.12)),q=k=>`${f1(cx+r2*Math.cos(a+k))} ${f1(cy+r2*Math.sin(a+k))}`;return`M${f1(cx+r*Math.cos(a))} ${f1(cy+r*Math.sin(a))} L${q(-w)} L${q(w)}Z`}),c);
const smooth=(p,k=8)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let j=0;j<k;j++){const t=j/k,z=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t);o.push([z(0),z(1),z(2)])}}o.push(p.at(-1));return o};
/* 點寫成 [x, y, 半徑]，尾端是圓的 */
const tubeD=p=>{const s=smooth(p),l=[],r=[];s.forEach((q,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],h=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2;l.push([q[0]+q[2]*Math.cos(h),q[1]+q[2]*Math.sin(h)]);r.push([q[0]-q[2]*Math.cos(h),q[1]-q[2]*Math.sin(h)])});
  const e=s.at(-1),b=s.at(-2),h=Math.atan2(e[1]-b[1],e[0]-b[0]),tip=[1,2,3,4,5].map(i=>{const a=h+Math.PI/2-i*Math.PI/6;return[e[0]+e[2]*Math.cos(a),e[1]+e[2]*Math.sin(a)]});
  return'M'+[...l,...tip,...r.reverse()].map(q=>f1(q[0])+' '+f1(q[1])).join('L')+'Z'};
const tube=(p,f=I,w=3,c=K)=>O(tubeD(p),f,w,c);
/* 手指：指甲在最後一節，side 是陰影在哪一邊（1 或 -1），nail=0 不畫指甲 */
const finger=(p,{side=1,nail=1,w=3,f=I}={})=>{const s=smooth(p),e=s.at(-1),b=s.at(-3),h=Math.atan2(e[1]-b[1],e[0]-b[0]),d=h*180/Math.PI,r=e[2];
  const m=s[Math.floor(s.length*.52)],m0=s[Math.floor(s.length*.52)-1],k=Math.atan2(m[1]-m0[1],m[0]-m0[0])*180/Math.PI;
  const sh=s.slice(1,-2).filter((_,i)=>i%3===0).map((q,i,a)=>{const z=a[Math.min(i+1,a.length-1)],y=a[Math.max(i-1,0)],t=Math.atan2(z[1]-y[1],z[0]-y[0])+side*Math.PI/2,o=[q[0]+q[2]*Math.cos(t),q[1]+q[2]*Math.sin(t)],v=[q[0]+q[2]*.25*Math.cos(t+.5*side),q[1]+q[2]*.25*Math.sin(t+.5*side)];return cutD(o[0],o[1],v[0],v[1],r*.17)}).join('');
  return tube(p,f,w)+P(sh,K)+G(m[0],m[1],m[2]/8,S('M-2 -4 Q1 0 -2 4 M2 -3 Q4 0 2 3',1.7),k)+(nail?G(e[0],e[1],r/8,O('M-3 -4.5 Q6 -5.5 6.500 0 Q6 5.5 -3 4.500 Q-5 0 -3 -4.500Z',I,1.8),d):'')};
/* 猴爪：(0,0) 在掌心，手指朝上。up 是中間三根還豎著幾根（許一個願就彎一根），half=1 表示有一根正在彎。wrist 是手腕的線條 */
/* 影子用 flat 顏色：paw({edge:K,nail:K}) 全黑，paw({ink:E,edge:E,nail:E}) 全紅 */
const paw=({up=3,half=0,wrist=[[0,14,15],[0,40,12],[0,66,14]],edge=I,nail=I,ink=K}={})=>{
  const fur=(p,w=2.6)=>tube(p,ink,w,edge),claw=(p,r=5.4)=>{const e=p.at(-1),b=p.at(-2),d=Math.atan2(e[1]-b[1],e[0]-b[0])*180/Math.PI;return G(e[0],e[1],r/5.4,O('M-3 -5 Q6 -6 14 1 Q5 5 -3 5 Q-5 0 -3 -5Z',nail,1.6,ink),d)};
  const lines=p=>{const a=p[0],z=p.at(-1);return cut(a[0]-1.5,a[1],z[0]-1.5,z[1],1.1,0,edge)};
  const one=(p,fold,mid)=>fold===1?fur(mid)+claw(mid):fold===2?'':fur(p)+lines(p)+claw(p);
  // 三根長手指從掌心邊緣長出來；bent 是正在彎的樣子
  const long=[[[-12,-14,7.6],[-18,-40,6.6],[-22,-62,5.4]],[[0,-16,7.8],[0,-46,6.8],[1,-72,5.4]],[[12,-14,7.6],[19,-38,6.6],[24,-58,5.4]]];
  const bent=[[[-12,-14,7.6],[-20,-34,7],[-34,-42,6],[-43,-33,5]],[[0,-16,7.8],[0,-38,7],[12,-48,6],[21,-39,5]],[[12,-14,7.6],[20,-32,7],[34,-39,6],[42,-29,5]]];
  // 最後剩的是食指。不要只留中間那根，看起來會像在比中指
  const order=[2,1,0],state=i=>{const k=order.indexOf(i),gone=3-up;return k<gone?(half&&k===gone-1?1:2):0};
  // 彎下去的手指最後畫：一個圓圓的指節，爪尖朝下收在掌心
  const fold=x=>claw([[x,-10],[x*.8,6]],6)+O(`M${x-8.5} -4 Q${x-10} -28 ${x} -29 Q${x+10} -28 ${x+8.5} -4 Q${x} 3 ${x-8.5} -4Z`,ink,2.4,edge)+cut(x-4.5,-20,x+4.5,-20,1.2,-2,edge)+cut(x-4,-15,x+4,-15,1,-2,edge);
  return fur([...wrist].reverse(),2.6)+comb([wrist[1][0]-6,wrist[1][1]-13,wrist[1][0]-6,wrist[1][1]+4],[wrist[1][0]+6,wrist[1][1]-13,wrist[1][0]+6,wrist[1][1]+4],3,1.2,0,edge)
    +[0,1,2].map(i=>one(long[i],state(i),bent[i])).join('')
    +fur([[14,14,8],[30,8,7],[40,-6,5.4]])+claw([[30,8],[40,-6]],5)
    +fur([[-14,14,8],[-30,8,7],[-39,-5,5.4]])+claw([[-30,8],[-39,-5]],5)
    +O('M-22 -6 Q-22 -22 0 -24 Q22 -22 22 -6 Q25 14 14 24 Q0 30 -14 24 Q-25 14 -22 -6Z',ink,2.6,edge)
    +P('M-10 18 H10 L9 34 H-9Z',ink)+[0,1,2].map(i=>state(i)===2?'':P(`M${[-12,0,12][i]-5.6} -26 h11.2 l${[2,0,-2][i]} 12 h-11Z`,ink)).join('')
    +[0,1,2].map(i=>state(i)===2?fold([-14,0,14][i]):'').join('')
    +cut(-12,15,12,13,1.4,2,edge)+cut(-9,20,9,19,1.1,1,edge)};
return{K,I,E,P,O,S,C,G,cut,cutD,comb,rays,tube,tubeD,finger,paw,
/* 整張一起過濾鏡：邊緣毛毛的，黑色裡有木紋的小白點 */
FILTER:`<filter id="block" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".085" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".62 .2" numOctaves="2" seed="8" result="m"/><feColorMatrix in="m" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 7.05" result="k"/><feComposite in="d" in2="k" operator="in"/></filter>`,
page:a=>`<rect width="400" height="300" fill="${I}"/><g filter="url(#block)">${a}</g>`};
};

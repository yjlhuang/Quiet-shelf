/* 紙劇場的紙：毛邊、纖維、受光邊、每片自己的影子。
   做法來自《夜鶯與玫瑰：紙劇場》，這支在瀏覽器裡跑，畫在 canvas 上。 */
window.PAPER=(()=>{
const mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:Math.max(1,Math.ceil(w)),height:Math.max(1,Math.ceil(h))});
const rng=seed=>{let a=(Math.floor(seed)*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}};
const hash=n=>rng(n*7919+13)(),lerp=(a,b,k)=>a+(b-a)*k;
const vn=(x,s)=>{const i=Math.floor(x),f=x-i,a=hash(i*131+s*977),b=hash((i+1)*131+s*977);return a+(b-a)*f*f*(3-2*f)};
/* 形狀 */
const ellipse=(cx,cy,rx,ry=rx,rot=0,n=48)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,x=Math.cos(a)*rx,y=Math.sin(a)*ry,c=Math.cos(rot),s=Math.sin(rot);return[cx+x*c-y*s,cy+x*s+y*c]});
const blob=(cx,cy,rx,ry,seed,lump=.14,n=60)=>{const r=rng(seed),p=[r()*6.28,r()*6.28,r()*6.28];return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,k=1+lump*(Math.sin(a*3+p[0])*.5+Math.sin(a*5+p[1])*.3+Math.sin(a*8+p[2])*.2);return[cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k]})};
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const ridgeY=(x,y,amp,seed,f)=>y+(vn(x*f,seed)-.5)*2*amp+(vn(x*f*3.1,seed+3)-.5)*amp*.35;
const ridge=(x0,x1,y,amp,seed,bottom,f=1/200)=>{const p=[];for(let x=x0;x<=x1+16;x+=16)p.push([x,ridgeY(x,y,amp,seed,f)]);return p.concat([[x1+16,bottom],[x0,bottom]])};
const quad=(a,b,c,n=24)=>Array.from({length:n},(_,i)=>{const u=i/(n-1),v=1-u;return[v*v*a[0]+2*u*v*b[0]+u*u*c[0],v*v*a[1]+2*u*v*b[1]+u*u*c[1]]});
const ribbon=(pts,w0,w1)=>{const L=[],Q=[],n=pts.length;pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=lerp(w0,w1,i/(n-1))/2;L.push([p[0]-dy/l*w,p[1]+dx/l*w]);Q.push([p[0]+dy/l*w,p[1]-dx/l*w])});return L.concat(Q.reverse())};
const blade=(x,y,h,w,bend)=>{const L=[],Q=[];for(let k=0;k<=10;k++){const f=k/10,xx=x+bend*f*f*h*.45,hw=w*(1-f)*.5;L.push([xx-hw,y-h*f]);Q.push([xx+hw,y-h*f])}return L.concat(Q.reverse())};
const leaf=(x,y,len,wid,g)=>Array.from({length:16},(_,i)=>{const f=i<8?i/8:(16-i)/8,v=(i<8?-1:1)*wid*Math.sin(Math.PI*f),u=f*len;return[x+u*Math.cos(g)-v*Math.sin(g),y+u*Math.sin(g)+v*Math.cos(g)]});
const cloud=(cx,cy,w,h,seed)=>{const r=rng(seed),n=5+Math.floor(r()*3),P=[];for(let i=0;i<n;i++){const k=i/(n-1),rr=h*(.42+.58*Math.sin(Math.PI*(.15+.7*k)))*(.85+r()*.3);P.push(ellipse(cx-w/2+w*k,cy-rr*.45,rr*1.25,rr*.8))}return P.concat([ellipse(cx,cy+h*.1,w*.62,h*.34)])};
/* 曲線用 SVG 路徑寫，再取點 */
const path=(d,step=2)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',d);const L=e.getTotalLength(),n=Math.max(8,Math.ceil(L/step));return Array.from({length:n},(_,i)=>{const p=e.getPointAtLength(L*i/n);return[p.x,p.y]})};
/* 紙 */
const orient=p=>{let s=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]});return s<0?p.slice().reverse():p};
const roughen=(poly,amp,seed,step=7)=>{const out=[],r=rng(seed);let dist=0;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy)||1,m=Math.max(1,Math.ceil(len/step));for(let j=0;j<m;j++){const k=j/m,d=dist+len*k,o=amp*((vn(d/38,seed)-.5)*1.6+(vn(d/9,seed+7)-.5)*.6)+(r()-.5)*amp*.25;out.push([p[0]+dx*k-dy/len*o,p[1]+dy*k+dx/len*o])}dist+=len});return out};
const trace=(a,P)=>{a.beginPath();for(const p of P){p.forEach((q,i)=>i?a.lineTo(...q):a.moveTo(...q));a.closePath()}};
const GRAIN=(()=>{const n=512,c=mk(n,n),x=c.getContext('2d'),id=x.createImageData(n,n),r=rng(9);for(let i=0;i<n*n;i++){const v=r(),l=v>.5?255:0;id.data.set([l,l,l,Math.pow(Math.abs(v-.5)*2,2)*30],i*4)}x.putImageData(id,0,0);
 /* 四邊接得起來，鋪滿時才看不到格線 */
 const wrap=f=>{for(const u of[-n,0,n])for(const v of[-n,0,n]){x.save();x.translate(u,v);f();x.restore()}};
 for(let i=0;i<70;i++){const gx=r()*n,gy=r()*n,rr=20+r()*60,g=x.createRadialGradient(gx,gy,0,gx,gy,rr);g.addColorStop(0,r()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;wrap(()=>x.fillRect(gx-rr,gy-rr,rr*2,rr*2))}
 for(let i=0;i<260;i++){x.strokeStyle=r()<.55?'rgba(255,255,255,.10)':'rgba(0,0,0,.08)';x.lineWidth=.4+r()*.8;let px=r()*n,py=r()*n,an=r()*6.28;const pts=[[px,py]];for(let k=0;k<7;k++){an+=(r()-.5)*.9;px+=Math.cos(an)*5;py+=Math.sin(an)*5;pts.push([px,py])}const line=new Path2D;pts.forEach((p,k)=>k?line.lineTo(...p):line.moveTo(...p));wrap(()=>x.stroke(line))}return c})();
/* 只留邊緣的一圈光：dx dy 是光照過來的方向 */
const rim=(A,dx,dy,col,alpha)=>{const a=A.getContext('2d'),B=mk(A.width,A.height),q=B.getContext('2d');q.drawImage(A,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,B.width,B.height);q.globalCompositeOperation='destination-out';q.drawImage(A,dx,dy);a.save();a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-atop';a.globalAlpha=alpha;a.drawImage(B,0,0);a.restore()};
const finish=(A,o={},seed=1)=>{const a=A.getContext('2d'),w=A.width,h=A.height,sh=o.shade??.18,r=rng(seed*3+1),k=o.rim??1;a.save();a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-atop';
 if(sh>0){const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,`rgba(255,255,255,${sh*.35})`);g.addColorStop(1,`rgba(0,0,0,${sh})`);a.fillStyle=g;a.fillRect(0,0,w,h)}
 a.translate(-Math.floor(r()*512),-Math.floor(r()*512));a.globalAlpha=o.tex??.9;a.fillStyle=a.createPattern(GRAIN,'repeat');a.fillRect(0,0,w+512,h+512);a.restore();
 if(k>0){rim(A,1.2*k,2*k,'#fff',.34);rim(A,-k,-1.8*k,'#000',.3)}};
const drop=(c,A,x,y,o)=>{c.save();c.shadowColor=`rgba(8,4,22,${o.salpha??.45})`;c.shadowBlur=o.blur??5;c.shadowOffsetX=o.sdx??2;c.shadowOffsetY=o.sdy??3;c.drawImage(A,x,y);c.restore()};
/* 一張剪紙：毛邊 → 填色 → 紙紋 → 邊緣受光 → 投影 */
const piece=(c,polys,color,o={})=>{const amp=o.rough??1.3,seed=o.seed??1,P=polys.map((p,i)=>orient(amp?roughen(p,amp,seed*37+i*101,o.step):p)),X=P.flat().map(q=>q[0]),Y=P.flat().map(q=>q[1]),pad=8,x0=Math.floor(Math.min(...X))-pad,y0=Math.floor(Math.min(...Y))-pad,A=mk(Math.max(...X)-x0+pad,Math.max(...Y)-y0+pad),a=A.getContext('2d');
 a.translate(-x0,-y0);trace(a,P);a.fillStyle=color;a.fill();if(o.within){a.globalCompositeOperation='destination-in';trace(a,o.within.map(orient));a.fill();a.globalCompositeOperation='source-over'}
 if(o.cut){a.globalCompositeOperation='destination-out';trace(a,o.cut.map((p,i)=>orient(roughen(p,amp,seed*41+i))));a.fill();a.globalCompositeOperation='source-over'}
 finish(A,o,seed);drop(c,A,x0,y0,o)};
/* 整層一起投影，層跟層之間才有距離；opt.back 是背光的顏色 */
const layer=(c,w,h,build,o={})=>{const A=mk(w,h);build(A.getContext('2d'));if(o.back)for(const d of [[2.5,1.5],[-2.5,1.5]])rim(A,d[0],d[1],o.back,o.ba??.55);drop(c,A,0,0,{blur:26,sdx:4,sdy:14,salpha:.55,...o})};
const glow=(c,x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.4,`rgba(${col},${a*.35})`);g.addColorStop(1,`rgba(${col},0)`);c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
return{path,mk,rng,hash,ellipse,blob,rect,ridge,ridgeY,quad,ribbon,blade,leaf,cloud,piece,layer,glow,GRAIN}})();

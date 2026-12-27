/* 用紙劇場的紙重畫《敞開的窗》。1200×900；手機會裁到接近正方，重點放在 x 174–1026。 */
{const {path,rng,hash,ellipse:E,blob,rect,ridge,ridgeY,quad,ribbon,blade,cloud,piece,layer,glow,GRAIN}=PAPER,W=1200,H=900;
const at=(x,y,s,f=1)=>p=>p.map(([a,b])=>[x+a*s*f,y+b*s]);
const arch=(x,y,w,h,r)=>{const p=[[x,y+h],[x,y+r]];for(let i=0;i<=24;i++){const a=Math.PI+Math.PI*i/24;p.push([x+w/2+Math.cos(a)*w/2,y+r+Math.sin(a)*r])}return p.concat([[x+w,y+h]])};
const sky=(c,cols,h)=>{const g=c.createLinearGradient(0,0,0,h);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.7;c.fillStyle=c.createPattern(GRAIN,'repeat');c.fillRect(0,0,W,H);c.globalAlpha=1};
const vignette=(c,a=.6)=>{const v=c.createRadialGradient(600,450,420,600,450,860);v.addColorStop(0,'rgba(14,6,30,0)');v.addColorStop(1,`rgba(14,6,30,${a})`);c.fillStyle=v;c.fillRect(0,0,W,H)};
/* 薇拉。臉寬約 90、高約 130，(0,0) 在兩眼中間。look 是看的方向 -1~1；mood 是 sly 或 wide */
const vera=(q,x,y,s,{look=-1,mood='sly',seed=700,skin='#f6cfae',skin2='#e9b793',bow=1}={})=>{const T=at(x,y,s);let n=seed;
 const p=(P,col,o={})=>piece(q,(typeof P==='string'?[path(P)]:[P]).map(T),col,{seed:n++,rough:.9,blur:8,sdx:3,sdy:5,salpha:.42,shade:.12,rim:.9,...o,...(o.within?{within:[T(o.within)]}:{})});
 const hair=['#2a2147','#372b5a','#221a3b','#43356b','#2f254f'],strand=(a,b,c,w0,w1,i,o={})=>p(ribbon(quad(a,b,c,26),w0,w1),hair[i%5],{blur:6,sdx:2,sdy:3,salpha:.45,shade:.1,...o});
 /* 後面的長髮 */
 p('M-56 128 Q-76 60 -65 0 Q-70 -92 0 -100 Q72 -92 66 0 Q78 62 60 128 Q30 140 0 136 Q-30 140 -56 128Z',hair[2],{blur:16,sdx:6,sdy:10});
 for(let i=0;i<4;i++){strand([-46+i*4,-30],[-66+i*7,50],[-58+i*8,136-i*5],15,7,i);strand([50-i*4,-30],[70-i*7,50],[62-i*8,138-i*5],15,7,i+1)}
 /* 洋裝：一片一片接起來 */
 p('M-14 38 H14 V92 H-14Z',skin2,{salpha:0,rim:0,shade:.3});
 p('M-96 176 Q-94 104 -46 88 L-14 82 Q0 100 14 82 L46 88 Q94 104 96 176Z','#a32f46',{blur:14,sdy:-2});
 p('M-46 88 Q-94 104 -96 176 H-58 Q-56 130 -46 88Z','#86253a',{blur:5});p('M46 88 Q94 104 96 176 H58 Q56 130 46 88Z','#7a2035',{blur:5});
 for(const [a,b] of[[-34,-26],[-20,-15],[20,15],[34,26]])p(ribbon([[b,104],[a,178]],1.6,3),'#8a273c',{salpha:.25,blur:3,rim:.5});
 p([[-6,98],[6,98],[7,178],[-7,178]],'#b83f55',{blur:4});for(const y of[112,130,148])p(E(0,y,2.6,2.6,0,16),'#edc06a',{rough:.3,blur:3,rim:.5});
 for(const f of[-1,1]){p([[0,96],[f*12,79],[f*24,78],[f*40,88],[f*27,113]].map(a=>a),'#fbf1dc',{blur:8});p([[0,96],[f*12,79],[f*21,95],[f*27,113]],'#e8d9bd',{salpha:.2,blur:3})}
 p([[0,97],[-13,91],[-14,103]],'#edb54c',{blur:5});p([[0,97],[13,91],[14,103]],'#d99b33',{blur:5});p(E(0,97,3.6,3.6,0,18),'#f5cd74',{rough:.3,blur:3});
 /* 臉 */
 p('M-46 -20 Q-50 22 -40 40 Q-25 62 0 64 Q25 62 40 40 Q50 22 46 -20 Q40 -64 0 -66 Q-40 -64 -46 -20Z',skin,{tex:.5,blur:14,sdx:3,sdy:9,salpha:.5,shade:.06});
 p('M40 -40 Q50 -14 47 14 Q42 50 6 64 Q33 48 38 18 Q41 -12 40 -40Z',skin2,{tex:.5,salpha:.12,blur:3,rim:.3,shade:0});
 for(const f of[-1,1])p(E(f*29,30,8.5,5.6,f*-.12),mood==='wide'?skin2:f<0?'#f0a796':'#e59a85',{salpha:.1,blur:2,rim:.35,shade:0});
 /* 眼睛：眼白、虹膜、瞳孔、眼皮都是分開的紙 */
 const face=p;for(const f of[-1,1]){const cx=f*21,wide=mood==='wide',lift=P=>(typeof P==='string'?path(P,1):P).map(([a,b])=>[cx+(a-cx)*1.08,5+b*1.16]),p=(P,c2,o={})=>face(lift(P),c2,o.within?{...o,within:lift(o.within)}:o),ey=path(wide?`M${cx-13} 2 Q${cx-10} -14 ${cx} -15 Q${cx+10} -14 ${cx+13} 2 Q${cx+8} 14 ${cx} 14 Q${cx-8} 14 ${cx-13} 2Z`:`M${cx-14*f} 1 Q${cx-7*f} -9 ${cx+3*f} -9 Q${cx+11*f} -8 ${cx+15*f} -2 Q${cx+9*f} 9 ${cx} 9 Q${cx-9*f} 9 ${cx-14*f} 1Z`,1),ix=cx+look*(wide?2:5.4),iy=wide?0:.2,r=wide?6.6:8.2,k={within:ey,rough:.2,salpha:.25,blur:2,sdx:0,sdy:1,rim:.4,shade:0,tex:.5};
  p(ey,'#fffaf0',{rough:.3,salpha:.25,blur:4,sdx:0,sdy:0,shade:0,rim:.5});p(E(ix,iy,r,r),'#8a4d22',k);p(E(ix,iy+r*.35,r*.72,r*.5),'#c07a35',{...k,salpha:0});p(E(ix,iy,r*.5,r*.5),'#1b1226',k);p(E(ix+r*.34,iy-r*.38,r*.24,r*.24,0,14),'#fffdf4',{...k,salpha:0,rim:0});
  if(!wide)p(`M${cx-16*f} -2 Q${cx-8*f} -14 ${cx+4*f} -14 Q${cx+13*f} -13 ${cx+17*f} -6 L${cx+16*f} -3 Q${cx+9*f} -6.5 ${cx+2*f} -6 Q${cx-7*f} -5 ${cx-14*f} 2Z`,'#efbf9c',{rough:.3,blur:3,sdx:0,sdy:2,salpha:.35,rim:.5,shade:0});
  p(wide?`M${cx-15*f} 2 Q${cx-11*f} -17 ${cx} -17.5 Q${cx+12*f} -17 ${cx+18*f} -4 Q${cx+10*f} -13.5 ${cx} -14 Q${cx-9*f} -13 ${cx-15*f} 2Z`:`M${cx-15*f} 2.5 Q${cx-7*f} -6.5 ${cx+3*f} -7 Q${cx+11*f} -7 ${cx+18*f} -5.5 Q${cx+16*f} -2.4 ${cx+14.5*f} -2 Q${cx+9*f} -4.8 ${cx+2*f} -4.8 Q${cx-7*f} -4 ${cx-15*f} 2.5Z`,'#1e1530',{rough:.3,blur:2,sdx:0,sdy:1,salpha:.3,rim:.3,shade:0})}
 /* 眉毛：一高一低就是在打主意 */
 const br=mood==='wide'?[[[-34,-26],[-22,-36],[-10,-30]],[[34,-26],[22,-36],[10,-30]]]:[[[-36,-17],[-24,-24],[-9,-17]],[[38,-26],[25,-35],[10,-23]]];br.forEach(b=>p(ribbon(quad(...b),1.8,4.4),'#2f254f',{rough:.3,blur:2,sdx:0,sdy:1,salpha:.3,rim:.4,shade:0}));
 /* 鼻子是一道摺痕 */
 p('M1 14 L-4 27 Q-1 30.500 4 28 L3 25Z',skin2,{rough:.2,salpha:.2,blur:2,sdx:1,sdy:1,rim:.4,shade:0});
 if(mood==='wide'){p(E(0,46,8.5,11.5),'#7a2234',{rough:.4,salpha:.15,blur:2,rim:.4});p(E(0,52,5.6,4.4),'#d8707a',{rough:.3,salpha:0,rim:.3,within:E(0,46,7.6,10.6)})}
 else{p('M-8 45.500 Q4 46 15 40.500 Q9 50.500 1 50.500 Q-5 50 -8 45.500Z','#dc8078',{rough:.3,blur:2,sdx:0,sdy:1.5,salpha:.3,rim:.5,shade:.1});p('M-14 43 Q2 46.500 18 37 Q22 34.500 21.500 32 Q25 36.500 19 39.500 Q3 49 -14 44.300Z','#8a3440',{rough:.2,salpha:0,rim:0,shade:0})}
 /* 瀏海：從分線往兩邊撥 */
 p('M-54 22 Q-62 -80 0 -86 Q62 -80 55 22 Q52 -14 40 -32 Q8 -34 -14 -62 Q-26 -36 -43 -24 Q-50 -6 -54 22Z',hair[0],{blur:12,sdx:2,sdy:7,salpha:.5});
 [[[-14,-82],[-48,-74],[-55,38],12,1.5,1],[[-13,-80],[-38,-70],[-49,12],13,1.5,3],[[-13,-78],[-28,-60],[-41,-10],13,1.5,4],
  [[-15,-76],[-14,-50],[-27,-17],13,1.5,0],[[-14,-74],[-4,-50],[-13,-20],12,1.5,3],[[-13,-75],[6,-54],[4,-24],13,1.5,1],
  [[-10,-83],[54,-84],[57,36],12,1.5,1],[[-10,-81],[44,-78],[52,14],13,1.5,4],[[-11,-79],[34,-68],[45,-6],14,1.5,3],[[-12,-76],[18,-54],[24,-20],14,1.5,2],[[-12,-77],[28,-62],[36,-14],14,1.5,1]].forEach(a=>strand(...a));
 /* 蝴蝶結 */
 if(bow){const B=(P,col,o)=>p(P.map(([a,b])=>[34+(a*.94+b*.34),-72+(-a*-.34+b*.94)]),col,{blur:7,...o});
  B([[-3,3],[-15,20],[-6,22],[2,6]],'#c98a2a');B([[3,3],[14,22],[6,24],[-1,6]],'#d99b33');
  for(const f of[-1,1]){B([[0,0],[f*10,-10],[f*26,-13],[f*29,2],[f*25,12],[f*9,7]],'#edb54c',{blur:9});B([[0,0],[f*29,2],[f*25,12],[f*9,7]],'#cf9230',{salpha:.2,blur:3});B([[0,0],[f*13,-3],[f*19,-9],[f*10,-10]],'#f8d483',{salpha:.2,blur:3})}
  B(E(0,0,5.5,6.5,0,20),'#f5cd74',{blur:6})}};
const cup=(q,x,y,s,seed=800)=>{const T=at(x,y,s),p=(P,col,o={})=>piece(q,[T(typeof P==='string'?path(P):P)],col,{seed:seed++,rough:.7,blur:8,sdx:2,sdy:5,salpha:.45,shade:.16,...o});
 p(E(0,20,40,7),'#d9c7a6');p(E(0,18,34,5),'#f3e8d2',{salpha:.2,blur:3});piece(q,[T(path('M24 -16 Q46 -20 44 -2 Q42 14 18 12 L20 6 Q36 7 37 -2 Q37 -11 24 -8Z'))],'#e6d8bd',{seed:seed++,rough:.6,blur:6});
 p('M-28 -22 H28 Q27 14 8 18 H-8 Q-27 14 -28 -22Z','#faf0dd',{shade:.22});p('M8 -22 H28 Q27 14 8 18 Q16 0 8 -22Z','#e6d8bd',{salpha:.12,blur:2});p('M-27 -10 Q0 -4 27 -10 L26 -5 Q0 1 -26 -5Z','#c25a66',{salpha:.2,blur:2,rough:.3});
 p(E(0,-22,28,5.5),'#e6d8bd',{salpha:.2,blur:3});p(E(0,-21.5,24,4),'#9a5424',{salpha:0,rough:.3})};
window.SCENES={/* 2 薇拉打量他 */
2:c=>{sky(c,['#8fc0c9','#c9dcc4','#f5e2ae','#f9cf8d'],560);
glow(c,250,300,420,'255,226,150',.35);
[[180,190,220,34,1,'#f3ead2'],[400,130,200,30,2,'#eadfc6'],[330,270,190,30,5,'#fbeccb']].forEach(([x,y,w,h,s,k])=>piece(c,cloud(x,y,w,h,s),k,{seed:s+40,blur:12,sdy:7,salpha:.22,shade:.12}));
const hill=(y,amp,s,col,trees,n,h0)=>layer(c,700,H,q=>{for(let i=0;i<n;i++){const x=hash(i*7+s)*640,h=h0*(.6+hash(i+s*3)*.8),yy=ridgeY(x,y,amp,s,1/200);piece(q,[ribbon([[x,yy+6],[x,yy-h*.6]],5,3)],'#6b4630',{seed:s+i,blur:3});piece(q,[blob(x,yy-h*.75,h*.42,h*.5,s+i,.2)],trees[i%trees.length],{seed:s+i,rough:1.2,blur:7,salpha:.35})}piece(q,[ridge(-30,730,y,amp,s,H+60)],col,{seed:s,rough:2,blur:8,salpha:.3})},{blur:16,sdy:-3,salpha:.28});
hill(470,24,11,'#b9bd84',['#c9a25c','#b7b277','#d08a4c'],12,60);hill(540,18,23,'#97a765',['#c9713a','#d99a44','#a95a34'],6,120);hill(620,12,37,'#7b9152',[],0,0);
/* 牆、直條壁紙、窗 */
const X=96,w=400,out=arch(X,120,w,650,190);
layer(c,W,H,q=>{piece(q,[rect(-30,-30,1260,960)],'#4b588c',{seed:601,rough:1.4,cut:[out],shade:.25});for(let i=0;i<9;i++){const x=600+i*76;piece(q,[rect(x,-20,34,800)],'#55639a',{seed:610+i,rough:.8,blur:2,salpha:.2,rim:.4,shade:.2})}},{blur:34,sdy:16,salpha:.7});
layer(c,W,H,q=>{piece(q,[arch(X-16,104,w+32,680,204)],'#f0dcb2',{seed:620,rough:1.1,cut:[arch(X+8,128,w-16,650,184)],shade:.2});piece(q,[rect(X+w/2-7,122,14,650)],'#e8d2a4',{seed:621,rough:.8});for(const y of[330,540])piece(q,[rect(X,y,w,12)],'#e8d2a4',{seed:622+y,rough:.8})},{blur:14,sdy:8,salpha:.5});
const curtain=(x0,f)=>layer(c,W,H,q=>{const cols=['#8c2a40','#a5334a','#7b2439','#b63e52'];for(let i=0;i<4;i++){const a=x0+f*i*34;piece(q,[ribbon(quad([a,40],[a+f*24,420],[a-f*14,640],26).concat(quad([a-f*14,640],[a-f*20,720],[a-f*4,800],14).slice(1)),50,40)],cols[i%4],{seed:640+i+x0,rough:1.3,blur:10,sdx:f*4,sdy:4,salpha:.5,shade:.25})}},{blur:24,sdx:f*8,sdy:12,salpha:.6});
curtain(-10,1);curtain(604,-1);
layer(c,W,H,q=>{piece(q,[rect(-30,34,690,22)],'#d8a24c',{seed:670,rough:1,shade:.35});piece(q,[E(664,45,20,20)],'#efc678',{seed:671,blur:6});for(let i=0;i<4;i++)for(const x of[8+i*34,600-i*34])piece(q,[E(x,48,10,17)],'#efc678',{seed:672+i,rough:.6,blur:4})},{blur:14,sdy:10});
/* 牆裙 */
layer(c,W,H,q=>{piece(q,[rect(-30,770,1260,170)],'#6d4531',{seed:680,rough:1.2,shade:.25});piece(q,[rect(-30,758,1260,20)],'#8d5d3e',{seed:681,rough:1,blur:8})},{blur:16,sdy:-4});
/* 薇拉，窗外的光打在左邊 */
layer(c,W,H,q=>vera(q,772,430,3.05,{look:-1}),{blur:34,sdx:14,sdy:18,salpha:.6,back:'#ffd9a0',ba:.3});
/* 茶 */
layer(c,W,H,q=>{piece(q,[rect(-30,822,610,120)],'#9c6540',{seed:690,rough:1.2,shade:.3});piece(q,[rect(-30,812,622,18)],'#b97c4f',{seed:691,rough:1,blur:7})},{blur:20,sdy:-4,sdx:6});
layer(c,W,H,q=>cup(q,330,768,2.5),{blur:14,sdy:8});
for(const [x,s] of[[316,1],[344,2]]){c.save();c.globalAlpha=.75;piece(c,[ribbon(quad([x,690],[x-26,660],[x,630],14).concat(quad([x,630],[x+24,600],[x+4,566],14).slice(1)),9,2)],'#fff8e6',{seed:695+s,rough:.4,blur:6,salpha:.25});c.restore()}
vignette(c,.45)},
/* 8 他們回來了 */
8:c=>{

sky(c,['#372c68','#6d3f7d','#c75f78','#f29a5e','#ffd27a'],640);
/* 太陽和雲 */
glow(c,600,420,520,'255,196,120',.5);piece(c,[E(600,400,148)],'#ffe9ae',{seed:3,rough:.8,blur:30,sdx:0,sdy:4,salpha:.25,shade:.08});glow(c,600,400,300,'255,226,160',.35);
[[330,190,330,50,1,'#5d3f7f'],[900,150,300,46,2,'#5a3c7c'],[250,320,300,40,3,'#a85080'],[960,300,280,42,4,'#a34d7c'],[760,250,210,26,5,'#8a4680'],[430,410,230,26,6,'#dd7a70'],[850,425,240,26,7,'#dd7a70']].forEach(([x,y,w,h,s,k])=>piece(c,cloud(x,y,w,h,s),k,{seed:s+40,blur:14,sdy:8,salpha:.35,shade:.2}));
/* 遠山和樹 */
const hill=(y,amp,s,col,tree,n,h0)=>layer(c,W,H,q=>{for(let i=0;i<n;i++){const x=hash(i*7+s)*W;if(Math.abs(x-600)<130&&h0>50)continue;const h=h0*(.6+hash(i+s*3)*.8),yy=ridgeY(x,y,amp,s,1/200);i%3?piece(q,[E(x,yy-h*.6,h*.17,h*.8)],tree,{seed:s+i,rough:1,blur:5,salpha:.35}):piece(q,[blob(x,yy-h*.35,h*.5,h*.5,s+i,.2)],tree,{seed:s+i,rough:1,blur:5,salpha:.35})}piece(q,[ridge(-30,W+30,y,amp,s,H+60)],col,{seed:s,rough:2,blur:8,salpha:.35})},{blur:18,sdy:-4,salpha:.35});
hill(500,30,11,'#a24f78','#93466f',22,40);glow(c,600,520,420,'255,180,120',.28);
hill(552,24,23,'#743c70','#663465',20,74);glow(c,600,580,460,'255,160,120',.2);
hill(606,16,37,'#4d2c60','#432555',0,0);
/* 草地上的光 */
c.save();c.globalCompositeOperation='lighter';c.translate(600,690);c.scale(1,.26);const lg=c.createRadialGradient(0,0,0,0,0,430);lg.addColorStop(0,'rgba(255,150,110,.42)');lg.addColorStop(1,'rgba(255,150,110,0)');c.fillStyle=lg;c.fillRect(-430,-430,860,860);c.restore();
/* 獵人：像折紙一樣一面一面拼。單位高約 104，腳在 0 */
const hunter=(q,x,y,s,seed,coat,f=1)=>{const T=at(x,y,s,f),p=(P,col,o={})=>piece(q,[T(P)],col,{seed:seed++,rough:.7,blur:4,sdx:1,sdy:2,salpha:.4,shade:.12,tex:.75,rim:.6,step:6,...o});
 p([[-15,-36],[-1,-36],[-4,-4],[-15,-4]],'#1d1430');p([[1,-36],[15,-36],[17,-6],[6,-6]],'#271a3c');
 p([[-16,-9],[-3,-9],[-3,0],[-22,0],[-21,-4]],'#120b20');p([[5,-10],[18,-10],[19,-2],[25,1],[5,1]],'#170e27');
 p(ribbon([[9,-46],[21,-78]],7,4),'#4b2b2b');p(ribbon([[20,-75],[34,-112]],3.4,2.4),'#19122a');
 p([[-14,-77],[-19,-72],[-27,-52],[-23,-36],[-16,-38],[-17,-52],[-10,-66]],'#2a1c42');
 p([[-2,-81],[-15,-76],[-19,-56],[-23,-28],[-2,-25],[1,-54]],'#231738');p([[-2,-81],[14,-77],[18,-54],[21,-29],[-2,-25],[1,-54]],'#35234e');
 p([[-15,-76],[-2,-81],[1,-54],[-10,-62]],'#2f2048',{salpha:.2});p([[14,-77],[-2,-81],[1,-54],[9,-64]],'#432d5d',{salpha:.2});
 p(rect(-19.5,-49,39,4.5),'#5a3636',{salpha:.3});
 p([[12,-76],[19,-71],[26,-56],[14,-46],[8,-51],[17,-58],[10,-66]],'#3d2959');p(E(10,-49,4,3.6),'#4d3444');
 p([[-9,-84],[0,-79],[9,-84],[11,-75],[0,-69],[-11,-75]],'#1a1129');
 p(E(0,-89,8.6,9.6),'#1a1129');p([[-9,-94],[-8,-103],[-2,-107],[6,-105],[9,-94]],'#2e1f46');p([[-9,-97],[9,-97],[9.4,-93.5],[-9.4,-93.5]],'#7a3a44',{salpha:.2});p([[-17,-92],[-9,-95.5],[9,-95.5],[17,-92],[8,-90.5],[-8,-90.5]],'#251839');
 for(const e of[-3.6,3.6]){glow(q,x+e*s,y-87.5*s,s*5,'255,244,200',.4);p(E(e,-87.5,1.5,1.5,0,14),'#fff6d6',{rough:0,shade:0,rim:0,salpha:0,tex:.2})}
 if(coat){p([[-12,-50],[-30,-53],[-36,-34],[-34,-13],[-27,-17],[-22,-11],[-16,-17],[-11,-14],[-12,-32]],'#f3ead6',{blur:9,sdy:5,salpha:.5,shade:.2});
  [[[-30,-53],[-24,-51],[-27,-17],[-34,-13],[-36,-34]],[[-18,-51],[-12,-50],[-12,-32],[-16,-17]]].forEach((f,i)=>p(f,i?'#ddd0bb':'#d6c8b6',{salpha:.18,blur:3}));
  p([[-28,-56],[-10,-54],[-9,-48],[-29,-49]],'#fff8e8',{salpha:.35});p([[-27,-58],[-20,-59],[-17,-47],[-24,-46]],'#2a1c42',{salpha:.45})}};
const cast=(x,y,w,l)=>{c.save();c.filter='blur(7px)';c.fillStyle='rgba(20,8,36,.5)';c.beginPath();c.moveTo(x-w,y);c.lineTo(x+w,y);c.lineTo(600+(x-600)*1.35+w*1.8,y+l);c.lineTo(600+(x-600)*1.35-w*1.8,y+l);c.fill();c.restore()};
cast(352,690,34,120);cast(850,684,32,120);
layer(c,W,H,q=>{hunter(q,352,694,2.75,300,0,-1);hunter(q,850,688,2.6,340)},{blur:12,sdy:6,salpha:.4,back:'#ffb27a',ba:.7});
cast(600,768,56,120);
layer(c,W,H,q=>hunter(q,600,772,4.1,380,1),{blur:18,sdy:8,salpha:.5,back:'#ffc98c',ba:.75});
/* 小獵犬 */
cast(752,780,44,70);
layer(c,W,H,q=>{const T=at(728,784,2.9);let n=420;const p=(P,col,o={})=>piece(q,[T(P)],col,{seed:n++,rough:.6,blur:4,sdx:1,sdy:2,salpha:.4,shade:.14,tex:.75,rim:.6,step:6,...o});
 p(ribbon(quad([-19,-24],[-30,-27],[-31,-38]),5,2),'#8a4a28');p([[-14,-16],[-9,-16],[-10,0],[-15,0]],'#5f2f1b');p([[9,-16],[14,-16],[14,0],[9,0]],'#5f2f1b');
 p([[-20,-26],[-8,-29],[-6,-12],[-14,-10],[-21,-16]],'#8d4b28');p([[-8,-29],[10,-29],[10,-11],[-6,-12]],'#a55c31');p([[10,-29],[18,-32],[20,-19],[13,-9],[8,-11]],'#b96c3a');p([[-20,-26],[-8,-29],[10,-29],[2,-23]],'#bb7340',{salpha:.2});
 p([[-20,-16],[-13,-15],[-14,-8],[-16,0],[-22,0],[-20,-8]],'#94502b');p([[13,-17],[19,-19],[19,0],[13,0]],'#a55c31');p([[-6,-13],[9,-12],[6,-8],[-2,-9]],'#7a3f22',{salpha:.2});
 p([[13,-30],[13,-41],[21,-45],[29,-40],[27,-29],[19,-26]],'#b3683a');p([[26,-39],[37,-34],[37,-29],[26,-28]],'#c98350');p(E(37,-33.5,2,1.7,0,14),'#1d1018',{rough:.2});
 p([[13,-42],[18,-43],[21,-32],[19,-21],[12,-20],[9,-28]],'#743a20',{blur:6});p(E(25.5,-37,1.5,1.5,0,14),'#fff6d6',{rough:0,rim:0,shade:0,salpha:0})},{blur:12,sdy:6,back:'#ffc98c',ba:.6});
/* 近處的草，把腳踩進草裡 */
const grass=(y,n,h0,h1,cols,s,w,o)=>layer(c,W,H,q=>{const r=rng(s);for(let i=0;i<n;i++)piece(q,[blade((i+r())/n*W,y+30,30+h0+r()*(h1-h0),w*(.7+r()*.6),(r()-.5)*1.5)],cols[i%cols.length],{seed:s+i,rough:.5,blur:4,sdy:2,salpha:.35,rim:.5,shade:.1});piece(q,[ridge(-30,W+30,y+8,5,s,H+60)],cols[0],{seed:s,blur:6,salpha:.3})},o);
grass(796,120,8,42,['#381f4c','#432657','#4f2d60'],500,9,{blur:12,sdy:-2,salpha:.35});
/* 房間：牆上挖一個落地窗，外面的光照進來 */
layer(c,W,H,q=>{piece(q,[rect(-30,-30,1260,960)],'#2a2148',{seed:601,rough:1.6,cut:[arch(170,52,860,790,150)],shade:.25,rim:1.4});
 for(let i=0;i<7;i++)for(const x of[14+i*22,1186-i*22])piece(q,[ribbon([[x,-10],[x,840]],3,3)],'#342a58',{seed:610+i,rough:.6,blur:2,salpha:.2,rim:.4,shade:0})},{blur:40,sdx:0,sdy:20,salpha:.8});
layer(c,W,H,q=>{piece(q,[arch(156,38,888,812,164)],'#ecd6aa',{seed:620,rough:1.2,cut:[arch(182,64,836,800,140)],shade:.3});piece(q,[rect(150,826,900,26)],'#d9bd8b',{seed:621,rough:1.2,blur:8});},{blur:16,sdx:3,sdy:8,salpha:.6});
/* 地板和照進來的光 */
layer(c,W,H,q=>{piece(q,[rect(-30,850,1260,90)],'#3c2440',{seed:630,rough:1.4,shade:.2})},{blur:14,sdy:-3});
c.save();c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,150,100,.3)';c.filter='blur(5px)';c.beginPath();c.moveTo(210,856);c.lineTo(990,856);c.lineTo(1080,900);c.lineTo(120,900);c.fill();c.restore();
/* 窗簾：一條一條的紙，深淺交錯就是皺褶 */
const curtain=f=>layer(c,W,H,q=>{const X=x=>f>0?x:W-x,cols=['#7b2439','#a5334a','#8c2a40','#b63e52','#721f34'];for(let i=0;i<7;i++){const x=4+i*36,k=i/6;piece(q,[ribbon(quad([X(x),10],[X(x+26+k*48),330],[X(x*.5+8),585],30).concat(quad([X(x*.5+8),585],[X(x*.62),720],[X(x*.86-4),882],20).slice(1)),54,34+k*8)],cols[i%5],{seed:640+i+(f>0?0:20),rough:1.4,blur:10,sdx:f*5,sdy:4,salpha:.5,shade:.28})}
 piece(q,[ribbon(quad([X(-20),566],[X(70),604],[X(150),574]),24,20)],'#e3ae55',{seed:660,blur:8,sdy:5,salpha:.5})},{blur:28,sdx:f*12,sdy:14,salpha:.65});
curtain(1);curtain(-1);
layer(c,W,H,q=>{piece(q,[rect(-30,14,1260,22)],'#d8a24c',{seed:670,rough:1,shade:.35});for(let i=0;i<8;i++)for(const x of[16+i*34,1184-i*34])piece(q,[E(x,28,10,17)],'#efc678',{seed:671+i,rough:.6,blur:4})},{blur:14,sdy:10});
vignette(c)}
};
}

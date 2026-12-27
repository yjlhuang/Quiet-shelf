/* 《敞開的窗》的人、狗和手。頭髮是一整塊剪影，五官只用簡單的線條；衣服才用摺紙的面。
   人物座標：(0,0) 在兩眼中間，臉寬約 94、高約 130，s 是放大倍數。 */
{const {path,ellipse:E,blob,rect,quad,ribbon,piece,glow}=PAPER;
const at=(x,y,s,f=1)=>p=>p.map(([a,b])=>[x+a*s*f,y+b*s]);
/* 把顏色往 t 拉近 k，遠處或逆光的東西用 */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,t,k)=>t?`rgb(${hex(a).map((v,i)=>Math.round(v+(hex(t)[i]-v)*k))})`:a;
/* 五官：簡單的線條和色塊，不分層、不打陰影。K 是最深的墨色 */
const K='#1b1430';
const ink=(q,x,y,s,d,w,col,fill)=>{q.save();q.translate(x,y);q.scale(s,s);q.lineCap=q.lineJoin='round';const P=new Path2D(d);if(fill){q.fillStyle=fill;q.fill(P)}if(w){q.lineWidth=w;q.strokeStyle=col;q.stroke(P)}q.restore()};
const BROW={calm:'M-39 -20 Q-26 -27 -12 -20 M12 -21 Q26 -30 40 -21',sly:'M-40 -19 Q-27 -25 -12 -17 M12 -25 Q26 -37 41 -26',worry:'M-40 -17 Q-28 -29 -12 -30 M12 -30 Q28 -29 40 -17',up:'M-41 -30 Q-27 -41 -12 -33 M12 -33 Q27 -41 41 -30'};
const features=(q,x,y,s,{mood='open',look=0,eye='#7a4a28',brow='calm',browC='#352849',mouth='flat',blush=.5,shade='#d08f6c',lash=0}={})=>{const S=(d,w,c)=>ink(q,x,y,s,d,w,c),F=(d,c)=>ink(q,x,y,s,d,0,0,c),dot=(cx,cy,r,c,ry=r)=>F(`M${cx-r} ${cy} a${r} ${ry} 0 1 0 ${r*2} 0 a${r} ${ry} 0 1 0 ${-r*2} 0Z`,c);
 q.save();q.globalAlpha=blush;dot(-33,25,11,'#ec8d82',7);dot(34,25,11,'#ec8d82',7);q.restore();
 for(const e of[-26,24]){if(mood==='happy'){S(`M${e-13} 2 Q${e} -13 ${e+13} 2`,4,K);continue}
  const w=mood==='wide',h=w?17:mood==='half'?9:12,r=w?6:8,ball=`M${e-14} 2 Q${e} ${2-h*1.5} ${e+14} 2 Q${e} ${2+h*(w?1.5:1)} ${e-14} 2Z`;F(ball,'#fffdf4');
  q.save();q.translate(x,y);q.scale(s,s);q.clip(new Path2D(ball));q.scale(1/s,1/s);q.translate(-x,-y);dot(e+look*5,1,r,eye);dot(e+look*5,1,r*.5,K);dot(e+look*5+2.5,-2,r*.26,'#fff');q.restore();
  S(`M${e-16} 2 Q${e} ${1-h*1.55} ${e+16} 2`,w?3:4,K)}
 S(BROW[brow],3.6,browC);S('M1 10 Q-3 21 3 23',2.2,shade);if(lash)S('M-40 -1 L-46 -6 M41 -1 L47 -6',2.6,K);
 if(mouth==='smirk')S('M-15 40 Q5 49 26 34 Q30 32 31 28',3.6,'#b23f53');if(mouth==='sad')S('M-12 45 Q2 35 16 45',3.4,'#b23f53');if(mouth==='flat')S('M-11 42 H14',3.4,'#8a4a44');if(mouth==='wavy')S('M-17 42 q6 -7 11 0 q6 7 12 0 q6 -7 12 0',3.4,'#9a4650');
 if(mouth==='smile'){F('M-20 34 Q2 42 24 34 Q18 58 2 58 Q-14 57 -20 34Z','#8e2f42');F('M-16 37 Q2 43 20 37 L17 43 Q2 48 -13 43Z','#fff')}
 if(mouth==='o'){dot(2,44,9,'#7b2436',12);dot(2,50,6,'#d8717a',4.5)}
 if(mouth==='scream'){dot(2,42,15,'#6d1f30',19);dot(2,52,10,'#d8717a',8);F('M-9 29 Q2 24 13 29 L11 34 Q2 31 -7 34Z','#fff')}};
/* 蝴蝶結，B 負責把每片放到定位 */
const bowOn=B=>{
  B([[-3,3],[-15,20],[-6,22],[2,6]],'#c98a2a');B([[3,3],[14,22],[6,24],[-1,6]],'#d99b33');
  for(const f of[-1,1]){B([[0,0],[f*10,-10],[f*26,-13],[f*29,2],[f*25,12],[f*9,7]],'#edb54c',{blur:9});B([[0,0],[f*29,2],[f*25,12],[f*9,7]],'#cf9230',{salpha:.2,blur:3});B([[0,0],[f*13,-3],[f*19,-9],[f*10,-10]],'#f8d483',{salpha:.2,blur:3})}
  B(E(0,0,5.5,6.5,0,20),'#f5cd74',{blur:6})};
/* 薇拉。臉寬約 90、高約 130，(0,0) 在兩眼中間。look 是看的方向 -1~1；mood 是 sly 或 wide */
const vera=(q,x,y,s,{look=-1,mood='sly',seed=700,skin='#f6cfae',skin2='#e9b793',bow=1,feat={}}={})=>{const T=at(x,y,s);let n=seed;
 const p=(P,col,o={})=>piece(q,(typeof P==='string'?[path(P)]:[P]).map(T),col,{seed:n++,rough:.9,blur:8,sdx:3,sdy:5,salpha:.42,shade:.12,rim:.9,...o,...(o.within?{within:[T(o.within)]}:{})});
 /* 後面的長髮：一整塊剪影 */
 p('M-55 150 Q-69 60 -63 2 Q-69 -92 -5 -100 Q65 -102 63 -14 Q65 70 79 150Z','#241c3d',{blur:16,sdx:6,sdy:10});
 /* 洋裝：一片一片接起來 */
 p('M-14 38 H14 V92 H-14Z',skin2,{salpha:0,rim:0,shade:.3});
 p('M-96 176 Q-94 104 -46 88 L-14 82 Q0 100 14 82 L46 88 Q94 104 96 176Z','#a32f46',{blur:14,sdy:-2});
 p('M-46 88 Q-94 104 -96 176 H-58 Q-56 130 -46 88Z','#86253a',{blur:5});p('M46 88 Q94 104 96 176 H58 Q56 130 46 88Z','#7a2035',{blur:5});
 for(const [a,b] of[[-34,-26],[-20,-15],[20,15],[34,26]])p(ribbon([[b,104],[a,178]],1.6,3),'#8a273c',{salpha:.25,blur:3,rim:.5});
 p([[-6,98],[6,98],[7,178],[-7,178]],'#b83f55',{blur:4});for(const y of[112,130,148])p(E(0,y,2.6,2.6,0,16),'#edc06a',{rough:.3,blur:3,rim:.5});
 for(const f of[-1,1]){p([[0,96],[f*12,79],[f*24,78],[f*40,88],[f*27,113]].map(a=>a),'#fbf1dc',{blur:8});p([[0,96],[f*12,79],[f*21,95],[f*27,113]],'#e8d9bd',{salpha:.2,blur:3})}
 p([[0,97],[-13,91],[-14,103]],'#edb54c',{blur:5});p([[0,97],[13,91],[14,103]],'#d99b33',{blur:5});p(E(0,97,3.6,3.6,0,18),'#f5cd74',{rough:.3,blur:3});
 /* 臉：一張乾淨的紙，五官只用線條 */
 p('M-47 -14 Q-49 38 -27 54 Q-12 67 2 66 Q18 66 30 54 Q49 36 47 -14 Q45 -64 0 -64 Q-45 -64 -47 -14Z',skin,{tex:.45,blur:12,sdx:2,sdy:7,salpha:.45,shade:0,rim:.6});
 features(q,x,y,s,{look,...(mood==='wide'?{mood:'wide',brow:'up',mouth:'o',blush:0}:{mood:'half',brow:'sly',mouth:'smirk'}),eye:'#a5602a',browC:'#352849',lash:1,...feat});
 /* 瀏海：一整塊，不切碎 */
 p('M-55 2 Q-59 -74 -1 -78 Q59 -76 55 2 Q49 -28 33 -40 Q29 -26 19 -22 Q21 -34 17 -44 Q-5 -24 -35 -24 Q-47 -16 -55 2Z','#30264f',{blur:9,sdx:2,sdy:5,salpha:.45});
 ink(q,x,y,s,'M-35 -52 Q-19 -66 3 -66 M31 -54 Q43 -44 47 -28',2,'#5a4a80');
 /* 蝴蝶結 */
 if(bow){const B=(P,col,o)=>p(P.map(([a,b])=>[40+(a*.94-b*.34),-68+(a*.34+b*.94)]),col,{blur:7,...o});
  bowOn(B)}};
const cup=(q,x,y,s,seed=800)=>{const T=at(x,y,s),p=(P,col,o={})=>piece(q,[T(typeof P==='string'?path(P):P)],col,{seed:seed++,rough:.7,blur:8,sdx:2,sdy:5,salpha:.45,shade:.16,...o});
 p(E(0,20,40,7),'#d9c7a6');p(E(0,18,34,5),'#f3e8d2',{salpha:.2,blur:3});piece(q,[T(path('M24 -16 Q46 -20 44 -2 Q42 14 18 12 L20 6 Q36 7 37 -2 Q37 -11 24 -8Z'))],'#e6d8bd',{seed:seed++,rough:.6,blur:6});
 p('M-28 -22 H28 Q27 14 8 18 H-8 Q-27 14 -28 -22Z','#faf0dd',{shade:.22});p('M8 -22 H28 Q27 14 8 18 Q16 0 8 -22Z','#e6d8bd',{salpha:.12,blur:2});p('M-27 -10 Q0 -4 27 -10 L26 -5 Q0 1 -26 -5Z','#c25a66',{salpha:.2,blur:2,rough:.3});
 p(E(0,-22,28,5.5),'#e6d8bd',{salpha:.2,blur:3});p(E(0,-21.5,24,4),'#9a5424',{salpha:0,rough:.3})};
/* 獵人：像折紙一樣一面一面拼。單位高約 104，腳在 0 */
const hunter=(q,x,y,s,seed,coat,f=1,{tint,k=.8,eyes=1}={})=>{const T=at(x,y,s,f),p=(P,col,o={})=>piece(q,[T(P)],mix(col,tint,k),{seed:seed++,rough:.7,blur:4,sdx:1,sdy:2,salpha:.4,shade:.12,tex:.75,rim:.6,step:6,...o});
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
 if(eyes)for(const e of[-3.6,3.6]){glow(q,x+e*s,y-87.5*s,s*5,'255,244,200',.4);p(E(e,-87.5,1.5,1.5,0,14),'#fff6d6',{rough:0,shade:0,rim:0,salpha:0,tex:.2})}
 if(coat){p([[-12,-50],[-30,-53],[-36,-34],[-34,-13],[-27,-17],[-22,-11],[-16,-17],[-11,-14],[-12,-32]],'#f3ead6',{blur:9,sdy:5,salpha:.5,shade:.2});
  [[[-30,-53],[-24,-51],[-27,-17],[-34,-13],[-36,-34]],[[-18,-51],[-12,-50],[-12,-32],[-16,-17]]].forEach((f,i)=>p(f,i?'#ddd0bb':'#d6c8b6',{salpha:.18,blur:3}));
  p([[-28,-56],[-10,-54],[-9,-48],[-29,-49]],'#fff8e8',{salpha:.35});p([[-27,-58],[-20,-59],[-17,-47],[-24,-46]],'#2a1c42',{salpha:.45})}};
/* 小獵犬 */
const dog=(q,x,y,s,{f=1,seed=420,tint,k=.8}={})=>{const T=at(x,y,s,f);let n=seed;const p=(P,col,o={})=>piece(q,[T(P)],mix(col,tint,k),{seed:n++,rough:.6,blur:4,sdx:1,sdy:2,salpha:.4,shade:.14,tex:.75,rim:.6,step:6,...o});
 p(ribbon(quad([-19,-24],[-30,-27],[-31,-38]),5,2),'#8a4a28');p([[-14,-16],[-9,-16],[-10,0],[-15,0]],'#5f2f1b');p([[9,-16],[14,-16],[14,0],[9,0]],'#5f2f1b');
 p([[-20,-26],[-8,-29],[-6,-12],[-14,-10],[-21,-16]],'#8d4b28');p([[-8,-29],[10,-29],[10,-11],[-6,-12]],'#a55c31');p([[10,-29],[18,-32],[20,-19],[13,-9],[8,-11]],'#b96c3a');p([[-20,-26],[-8,-29],[10,-29],[2,-23]],'#bb7340',{salpha:.2});
 p([[-20,-16],[-13,-15],[-14,-8],[-16,0],[-22,0],[-20,-8]],'#94502b');p([[13,-17],[19,-19],[19,0],[13,0]],'#a55c31');p([[-6,-13],[9,-12],[6,-8],[-2,-9]],'#7a3f22',{salpha:.2});
 p([[13,-30],[13,-41],[21,-45],[29,-40],[27,-29],[19,-26]],'#b3683a');p([[26,-39],[37,-34],[37,-29],[26,-28]],'#c98350');p(E(37,-33.5,2,1.7,0,14),'#1d1018',{rough:.2});
 p([[13,-42],[18,-43],[21,-32],[19,-21],[12,-20],[9,-28]],'#743a20',{blur:6});p(E(25.5,-37,1.5,1.5,0,14),'#fff6d6',{rough:0,rim:0,shade:0,salpha:0})};
/* 一隻手。(x,y) 是手腕，rot 0 是手指朝上；open 張開、flat 併攏、grip 握著。先畫手再畫袖子 */
const turn=(x,y,s,rot,f=1)=>{const a=rot*Math.PI/180,c=Math.cos(a),n=Math.sin(a);return p=>p.map(([u,v])=>[x+(u*f*c-v*n)*s,y+(u*f*n+v*c)*s])};
const cap=(a,b,r)=>{const t=Math.atan2(b[1]-a[1],b[0]-a[0]),o=[];for(let i=0;i<=10;i++)o.push([b[0]+r*Math.cos(t-Math.PI/2+Math.PI*i/10),b[1]+r*Math.sin(t-Math.PI/2+Math.PI*i/10)]);for(let i=0;i<=10;i++)o.push([a[0]+r*Math.cos(t+Math.PI/2+Math.PI*i/10),a[1]+r*Math.sin(t+Math.PI/2+Math.PI*i/10)]);return o};
const hand=(q,x,y,s,rot,{pose='open',f=1,skin='#f7d8bd',line='#cf9877',seed=900}={})=>{const T=turn(x,y,s,rot,f),w=pose==='flat'?.35:1,P=pose==='grip'?[path('M-13 6 L-15 -14 Q-16 -30 -3 -30 L8 -30 Q17 -28 16 -14 L12 6Z')]:[path('M-11 6 L-14 -18 Q-14 -27 0 -27 Q14 -27 14 -18 L11 6Z'),...[[-10,-23,-10-9*w,-41],[-3.4,-25,-3.4-2.5*w,-47],[3.4,-25,3.4+3*w,-46],[10,-22,10+8*w,-38]].map(([a,b,c,d])=>cap([a,b],[c,d],4.2)),pose==='flat'?cap([9,-9],[17,-24],4.3):cap([9,-9],[25,-21],4.3)];
 piece(q,P.map(T),skin,{seed,rough:.5,tex:.45,blur:9,sdx:2,sdy:5,salpha:.4,shade:.04,rim:.6});
 q.save();q.translate(x,y);q.rotate(rot*Math.PI/180);q.scale(s*f,s);(pose==='grip'?['M-13 -22 H1 M-14 -14.5 H1 M-13 -7 H0','M4 -24 Q11 -20 9 -9']:['M-5 -10 Q2 -15 9 -11']).forEach(d=>ink(q,0,0,1,d,1.7,line));q.restore()};
/* 袖子：從肩膀沿著 pts 一路到手腕，暗的那半是摺痕，最後接袖口 */
const sleeve=(q,pts,w0,w1,col,dark,cuff='#f4eddc',seed=930)=>{const n=pts.length,a=pts[n-3],b=pts[n-1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],off=pts.map((p,i)=>{const u=pts[Math.max(0,i-1)],v=pts[Math.min(n-1,i+1)],m=Math.hypot(v[0]-u[0],v[1]-u[1])||1,w=w0+(w1-w0)*i/(n-1);return[p[0]-(v[1]-u[1])/m*w*.27,p[1]+(v[0]-u[0])/m*w*.27]});
 piece(q,[ribbon([[b[0]-d[0]*12,b[1]-d[1]*12],[b[0]+d[0]*22,b[1]+d[1]*22]],w1*.86,w1*.8)],cuff,{seed,blur:7});
 piece(q,[ribbon(pts,w0,w1)],col,{seed:seed+1,rough:1.2,blur:12,sdx:3,sdy:6});piece(q,[ribbon(off,w0*.46,w1*.46)],dark,{seed:seed+2,rough:1,blur:3,salpha:.18,rim:.5})};
const FACE='M-47 -14 Q-49 38 -27 54 Q-12 67 2 66 Q18 66 30 54 Q49 36 47 -14 Q45 -64 0 -64 Q-45 -64 -47 -14Z';
const maker=(q,x,y,s,seed)=>{const T=at(x,y,s);let n=seed;return(P,col,o={})=>piece(q,(typeof P==='string'?[path(P)]:[P]).map(T),col,{seed:n++,rough:.9,blur:8,sdx:3,sdy:5,salpha:.42,shade:.12,rim:.9,...o})};
const face=(p,skin)=>p(FACE,skin,{tex:.45,blur:12,sdx:2,sdy:7,salpha:.45,shade:0,rim:.6}),ears=(p,skin)=>{for(const x of[-48,48])p(E(x,8,10),skin,{tex:.45,shade:0,blur:5})};
/* 納特爾先生 */
const nuttel=(q,x,y,s,{feat={},skin='#f7d8bd',seed=1000,sweat=1}={})=>{const p=maker(q,x,y,s,seed);
 p('M-94 176 Q-90 96 -36 84 L38 84 Q90 96 94 176Z','#5f7396',{blur:14,sdy:-2});p('M-36 84 Q-90 96 -94 176 H-66 Q-66 120 -36 84Z','#4b5c7c',{blur:4});p('M38 84 Q90 96 94 176 H68 Q68 120 38 84Z','#435372',{blur:4});
 p('M-20 40 H22 V88 Q0 108 -20 88Z','#e2b08f',{salpha:0,rim:0,shade:.3});p('M-30 82 L0 104 L32 82 L24 176 H-22Z','#f4eddc');for(const v of[128,146,164])p(E(0,v,2.4,2.4,0,16),'#c9b896',{rough:.3,blur:2});
 p('M-38 82 L-14 176 H-46 L-58 122 L-46 116 L-56 108Z','#6f84a8');p('M40 82 L16 176 H48 L60 122 L48 116 L58 108Z','#566a8d');p('M-30 82 L0 104 L-15 118Z','#fffaf0',{blur:5});p('M32 82 L0 104 L16 118Z','#e8dfca',{blur:5});
 p([[0,103],[-20,93],[-20,114]],'#d99b43',{blur:5});p([[0,103],[20,93],[20,114]],'#b97a2c',{blur:5});p(E(0,103.5,4.6,5,0,18),'#edb55a',{rough:.3,blur:3});
 ears(p,'#efc09c');face(p,skin);features(q,x,y,s,{shade:'#cf9877',eye:'#4d7a86',brow:'worry',browC:'#5a3420',mouth:'wavy',blush:.3,...feat});
 for(const e of[-26,24])ink(q,x,y,s,`M${e-19} 1 a19 19 0 1 0 38 0 a19 19 0 1 0 -38 0Z`,3,'#6b4a2a','rgba(223,242,245,.2)');ink(q,x,y,s,'M-7 0 Q-1 -5 5 0',3,'#6b4a2a');
 p('M-54 -4 Q-62 -52 -40 -70 L-46 -84 L-24 -78 L-16 -94 L2 -80 L20 -92 L26 -76 L46 -78 L42 -62 Q60 -48 53 -4 Q48 -28 36 -38 L24 -30 L14 -44 L-2 -32 L-14 -44 L-28 -30 Q-46 -26 -54 -4Z','#7d4a2b',{blur:9,sdx:2});ink(q,x,y,s,'M-28 -62 Q-14 -72 0 -66 M14 -70 Q28 -68 36 -58',2,'#a86f45');
 if(sweat)for(const d of['M62 -30 q10 14 0 19 q-10 -5 0 -19Z','M-64 -8 q8 12 0 16 q-8 -4 0 -16Z'])p(d,'#a9d8ea',{rough:.4,blur:5})};
/* 阿姨 */
const aunt=(q,x,y,s,{feat={},seed=1100}={})=>{const p=maker(q,x,y,s,seed),skin='#fbdcc2';
 p(E(4,-92,27),'#8a4a35',{blur:10});ink(q,x,y,s,'M-10 -98 Q2 -112 20 -102 M-12 -86 Q4 -100 24 -88',2,'#b06a4c');
 p('M-96 176 Q-94 94 -36 84 L38 84 Q94 94 96 176Z','#8b74a8',{blur:14,sdy:-2});p('M-36 84 Q-94 94 -96 176 H-62 Q-62 118 -36 84Z','#75608f',{blur:4});p('M38 84 Q94 94 96 176 H62 Q62 118 38 84Z','#6b5785',{blur:4});for(const[a,b]of[[-36,-24],[-16,-10],[16,10],[36,24]])p(ribbon([[b,116],[a,178]],1.6,3),'#76618f',{salpha:.25,blur:3,rim:.5});
 p('M-22 40 H24 V88 Q0 104 -22 88Z','#e4b291',{salpha:0,rim:0,shade:.3});p('M-40 82 Q0 118 0 122 Q-46 104 -40 82Z','#f6ecf8');p('M42 82 Q4 118 0 122 Q46 104 42 82Z','#dccde2');p(E(0,115,7.5),'#d9942b',{rough:.4,blur:5});p(E(0,115,4,4,0,20),'#f5cd74',{rough:.3,blur:2});
 face(p,skin);features(q,x,y,s,{mood:'happy',brow:'up',browC:'#6e3a2a',mouth:'smile',blush:.75,...feat});
 p('M-54 6 Q-62 -72 0 -78 Q62 -74 55 6 Q50 -34 6 -46 Q-44 -38 -54 6Z','#a45b3f',{blur:9,sdx:2});ink(q,x,y,s,'M-40 -36 Q-26 -58 2 -62 M10 -62 Q34 -56 44 -36',2,'#c98261');for(const e of[-49,50])p(E(e,30,5,5,0,20),'#fff3dc',{rough:.3,blur:4})};
/* 姨丈 */
const uncle=(q,x,y,s,{feat={},seed=1200}={})=>{const p=maker(q,x,y,s,seed);
 p('M-100 176 Q-96 94 -38 82 L40 82 Q96 94 100 176Z','#6c6a41',{blur:14,sdy:-2});p('M-38 82 Q-96 94 -100 176 H-70 Q-70 118 -38 82Z','#585631',{blur:4});p('M40 82 Q96 94 100 176 H72 Q72 118 40 82Z','#4f4d2b',{blur:4});
 p('M-24 40 H26 V88 Q0 106 -24 88Z','#c98a66',{salpha:0,rim:0,shade:.3});p('M-36 80 L0 108 L38 80 L28 176 H-24Z','#e9dcc0');p([[-7,106],[7,106],[9,176],[-9,176]],'#9c3a34',{blur:4});p([[-7,104],[7,104],[5,116],[-5,116]],'#b84a42',{blur:4});
 p('M-42 82 L-12 176 H-46 L-64 124 L-50 118 L-60 108Z','#7d7a4d');p('M44 82 L14 176 H48 L66 124 L52 118 L62 108Z','#646138');p('M-36 80 L0 108 L-18 122Z','#f7edd6',{blur:5});p('M38 80 L0 108 L20 122Z','#d8c9a9',{blur:5});
 for(const[a,b,r]of[[-74,140,6],[-82,152,3.5],[-66,156,3],[78,138,5],[70,150,3]])p(blob(a,b,r,r*.8,a+200,.3,24),'#5a3a22',{rough:.4,blur:2,salpha:.25});
 ears(p,'#dd9f78');face(p,'#e9b08a');features(q,x,y,s,{shade:'#b87650',brow:'up',browC:'#5d3a22',mouth:'flat',blush:.5,...feat});p('M0 26 Q-14 18 -36 36 Q-18 46 0 36 Q20 46 38 36 Q16 18 0 26Z','#7a4a28',{blur:6});
 p('M-56 -22 Q-60 -78 0 -84 Q62 -78 56 -22 Q0 -40 -56 -22Z','#8a7a4e',{blur:9});p('M20 -80 Q62 -72 56 -22 Q42 -28 26 -30 Q34 -56 20 -80Z','#76683f',{salpha:.2,blur:3});p('M-22 -80 Q-34 -56 -28 -29 Q-44 -26 -56 -22 Q-60 -70 -22 -80Z','#9a8a5b',{salpha:.2,blur:3});p(E(0,-84,5,3.6,0,20),'#6b5d38',{rough:.4,blur:3});p('M-60 -18 Q0 -46 62 -18 Q36 -14 0 -22 Q-34 -14 -60 -18Z','#6b5d38',{blur:9})};
/* 單獨一個蝴蝶結 */
const bow=(q,x,y,s,rot,seed=880)=>{const T=turn(x,y,s,rot);let n=seed;bowOn((P,col,o={})=>piece(q,[T(P)],col,{seed:n++,rough:.9,blur:7,sdx:3,sdy:5,salpha:.42,shade:.12,rim:.9,...o}))};
window.CAST={vera,nuttel,aunt,uncle,hunter,dog,cup,hand,sleeve,bow,turn};}

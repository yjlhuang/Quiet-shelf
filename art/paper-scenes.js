/* 用紙劇場的紙重畫《敞開的窗》。1200×900；手機會裁到接近正方，重點放在 x 174–1026。 */
window.SCENES={
/* 8 他們回來了 */
8:c=>{const {rng,hash,ellipse:E,blob,rect,ridge,ridgeY,quad,ribbon,blade,cloud,piece,layer,glow,GRAIN}=PAPER,W=1200,H=900;
const g=c.createLinearGradient(0,0,0,640);['#372c68','#6d3f7d','#c75f78','#f29a5e','#ffd27a'].forEach((s,i)=>g.addColorStop(i/4,s));c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.7;c.fillStyle=c.createPattern(GRAIN,'repeat');c.fillRect(0,0,W,H);c.globalAlpha=1;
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
const at=(x,y,s,f=1)=>p=>p.map(([a,b])=>[x+a*s*f,y+b*s]);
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
const arch=(x,y,w,h,r)=>{const p=[[x,y+h],[x,y+r]];for(let i=0;i<=24;i++){const a=Math.PI+Math.PI*i/24;p.push([x+w/2+Math.cos(a)*w/2,y+r+Math.sin(a)*r])}return p.concat([[x+w,y+h]])};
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
/* 四角暗一點 */
const v=c.createRadialGradient(600,450,420,600,450,860);v.addColorStop(0,'rgba(14,6,30,0)');v.addColorStop(1,'rgba(14,6,30,.6)');c.fillStyle=v;c.fillRect(0,0,W,H)}
};

/* 用紙劇場的紙重畫《敞開的窗》。1200×900；手機會裁到接近正方，重點放在 x 174–1026。 */
{const {rng,hash,ellipse:E,blob,rect,ridge,ridgeY,quad,ribbon,blade,leaf,cloud,piece,layer,glow,GRAIN}=PAPER,{vera,nuttel,aunt,uncle,hunter,dog,cup,hand,sleeve,bow,turn}=CAST,W=1200,H=900;
const at=(x,y,s,f=1)=>p=>p.map(([a,b])=>[x+a*s*f,y+b*s]);
const arch=(x,y,w,h,r)=>{const p=[[x,y+h],[x,y+r]];for(let i=0;i<=24;i++){const a=Math.PI+Math.PI*i/24;p.push([x+w/2+Math.cos(a)*w/2,y+r+Math.sin(a)*r])}return p.concat([[x+w,y+h]])};
const sky=(c,cols,h)=>{const g=c.createLinearGradient(0,0,0,h);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.7;c.fillStyle=c.createPattern(GRAIN,'repeat');c.fillRect(0,0,W,H);c.globalAlpha=1};
const vignette=(c,a=.6)=>{const v=c.createRadialGradient(600,450,420,600,450,860);v.addColorStop(0,'rgba(14,6,30,0)');v.addColorStop(1,`rgba(14,6,30,${a})`);c.fillStyle=v;c.fillRect(0,0,W,H)};
/* 房間：直條壁紙、拱窗、窗簾、窗簾桿、牆裙。窗在 x、寬 w，先把窗外畫好再叫它 */
const room=(c,X,w,{wall='#4b588c',stripe='#55639a',wood='#6d4531',edge='#8d5d3e'}={})=>{
layer(c,W,H,q=>{piece(q,[rect(-30,-30,1260,960)],wall,{seed:601,rough:1.4,cut:[arch(X,120,w,650,190)],shade:.25});for(let i=0;i<16;i++){const x=-8+i*76;if(x>X-150&&x<X+w+90)continue;piece(q,[rect(x,-20,34,800)],stripe,{seed:610+i,rough:.8,blur:2,salpha:.2,rim:.4,shade:.2})}},{blur:34,sdy:16,salpha:.7});
layer(c,W,H,q=>{piece(q,[arch(X-16,104,w+32,680,204)],'#f0dcb2',{seed:620,rough:1.1,cut:[arch(X+8,128,w-16,650,184)],shade:.2});piece(q,[rect(X+w/2-7,122,14,650)],'#e8d2a4',{seed:621,rough:.8});for(const y of[330,540])piece(q,[rect(X,y,w,12)],'#e8d2a4',{seed:622+y,rough:.8})},{blur:14,sdy:8,salpha:.5});
const curtain=(x0,f)=>layer(c,W,H,q=>{const cols=['#8c2a40','#a5334a','#7b2439','#b63e52'];for(let i=0;i<4;i++){const a=x0+f*i*34;piece(q,[ribbon(quad([a,40],[a+f*24,420],[a-f*14,640],26).concat(quad([a-f*14,640],[a-f*20,720],[a-f*4,800],14).slice(1)),50,40)],cols[i%4],{seed:640+i+(f>0?0:20),rough:1.3,blur:10,sdx:f*4,sdy:4,salpha:.5,shade:.25})}},{blur:24,sdx:f*8,sdy:12,salpha:.6});
curtain(X-106,1);curtain(X+w+108,-1);
layer(c,W,H,q=>{const a=X-158,b=X+w+164;piece(q,[rect(a,34,b-a,22)],'#d8a24c',{seed:670,rough:1,shade:.35});for(const x of[a,b+4])piece(q,[E(x,45,20,20)],'#efc678',{seed:671,blur:6});for(let i=0;i<4;i++)for(const x of[X-88+i*34,X+w+104-i*34])piece(q,[E(x,48,10,17)],'#efc678',{seed:672+i,rough:.6,blur:4})},{blur:14,sdy:10});
layer(c,W,H,q=>{piece(q,[rect(-30,770,1260,170)],wood,{seed:680,rough:1.2,shade:.25});piece(q,[rect(-30,758,1260,20)],edge,{seed:681,rough:1,blur:8})},{blur:16,sdy:-4})};
const steam=(c,x,y)=>{for(const [d,n] of[[-14,1],[14,2]]){const a=x+d;c.save();c.globalAlpha=.75;piece(c,[ribbon(quad([a,y],[a-26,y-30],[a,y-60],14).concat(quad([a,y-60],[a+24,y-90],[a+4,y-124],14).slice(1)),9,2)],'#fff8e6',{seed:695+n,rough:.4,blur:6,salpha:.25});c.restore()}};
const clouds=(c,list,o={})=>list.forEach(([x,y,w,h,s,k])=>piece(c,cloud(x,y,w,h,s),k,{seed:s+40,blur:13,sdy:8,salpha:.32,shade:.18,...o}));
/* 一層山坡，上面長樹。tall 是柏樹，沒有的話是圓樹 */
const hills=(c,y,amp,s,col,trees=[],n=0,h0=0,{tall=0,skip}={})=>layer(c,W,H,q=>{for(let i=0;i<n;i++){const x=hash(i*7+s)*W;if(skip&&x>skip[0]&&x<skip[1])continue;const h=h0*(.6+hash(i+s*3)*.8),yy=ridgeY(x,y,amp,s,1/200),k=trees[i%trees.length];if(tall&&i%3)piece(q,[E(x,yy-h*.6,h*.17,h*.8)],k,{seed:s+i,rough:1,blur:5,salpha:.35});else{piece(q,[ribbon([[x,yy+6],[x,yy-h*.6]],5,3)],'#4a3040',{seed:s+i,blur:3});piece(q,[blob(x,yy-h*.75,h*.42,h*.5,s+i,.2)],k,{seed:s+i,rough:1.2,blur:7,salpha:.35})}}piece(q,[ridge(-30,W+30,y,amp,s,H+60)],col,{seed:s,rough:2,blur:8,salpha:.32})},{blur:17,sdy:-4,salpha:.32});
const grassy=(c,y,n,h0,h1,cols,s,w=9)=>layer(c,W,H,q=>{const r=rng(s);for(let i=0;i<n;i++)piece(q,[blade((i+r())/n*W,y+30,30+h0+r()*(h1-h0),w*(.7+r()*.6),(r()-.5)*1.5)],cols[i%cols.length],{seed:s+i,rough:.5,blur:4,sdy:2,salpha:.35,rim:.5,shade:.1});piece(q,[ridge(-30,W+30,y+8,5,s,H+60)],cols[0],{seed:s,blur:6,salpha:.3})},{blur:12,sdy:-2,salpha:.35});
/* 傍晚的窗外，太陽在 sx */
const dusk=(c,sx,sy=420,r=86)=>{sky(c,['#43357a','#7b4a86','#d06a7c','#f4a463','#ffd689'],640);glow(c,sx,sy,r*4,'255,196,120',.45);piece(c,[E(sx,sy,r)],'#ffe9ae',{seed:3,rough:.8,blur:26,sdx:0,sdy:4,salpha:.2,shade:.08});clouds(c,[[sx-190,200,250,36,1,'#64458a'],[sx+150,250,220,32,5,'#8f4f88'],[sx-120,330,200,26,6,'#c0607c'],[sx+190,410,190,24,7,'#e07f72'],[sx-330,280,220,30,5,'#8f4f88'],[sx+390,180,260,36,1,'#64458a']]);
hills(c,520,24,11,'#a24f78',['#93466f'],22,44,{tall:1});glow(c,sx,560,360,'255,170,120',.22);hills(c,580,18,23,'#743c70',['#663465'],14,80,{tall:1,skip:[sx-90,sx+90]});hills(c,650,12,37,'#4f2e63')};
const stars=(c,n,h=420,s=77)=>{const r=rng(s);for(let i=0;i<n;i++){const x=r()*W,y=r()*h;c.fillStyle=`rgba(255,246,214,${.4+r()*.6})`;c.beginPath();c.arc(x,y,1.2+r()*2,0,7);c.fill()}for(let i=0;i<n/7;i++){const x=r()*W,y=r()*h,z=9+r()*8,P=[];for(let k=0;k<8;k++){const a=k*Math.PI/4,q=k%2?z*.32:z;P.push([x+Math.cos(a)*q,y+Math.sin(a)*q])}piece(c,[P],'#ffeeb8',{seed:s+i,rough:.4,blur:5,salpha:.3,rim:.5})}};
const moon=(c,x,y,r)=>{glow(c,x,y,r*4,'240,230,190',.28);piece(c,[E(x,y,r)],'#f5e8c2',{seed:5,rough:.7,blur:24,sdx:0,sdy:4,salpha:.3,shade:.1});[[-.3,-.22,.2],[.35,.3,.13],[.12,-.45,.08],[-.2,.42,.1]].forEach(([a,b,k],i)=>piece(c,[E(x+a*r,y+b*r,k*r)],'#e6d6aa',{seed:20+i,rough:.5,blur:2,sdx:1,sdy:1,salpha:.2,rim:.5,shade:0}))};
const ring=(x,y,r,w)=>({P:[E(x,y,r,r,0,70)],cut:[E(x,y,r-w,r-w,0,70)]});
const DARK={wall:'#3f3d70',stripe:'#48467c',wood:'#4a2f3c',edge:'#6d4648'};
window.SCENES={/* 0 書名頁 */
0:c=>{dusk(c,760,400,80);layer(c,W,H,q=>{hunter(q,425,692,1.15,300,0,-1,{tint:'#3a1f50',k:.5});hunter(q,522,702,1.4,340,0,1,{tint:'#3a1f50',k:.4});hunter(q,690,694,1.15,380,0,1,{tint:'#3a1f50',k:.5})},{blur:8,sdy:4,back:'#ffb27a',ba:.7});grassy(c,716,90,4,26,['#381f4c','#432657','#4f2d60'],500,7);
room(c,330,540,DARK);c.save();c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,150,100,.34)';c.filter='blur(6px)';c.beginPath();c.moveTo(350,782);c.lineTo(850,782);c.lineTo(1000,900);c.lineTo(200,900);c.fill();c.restore();vignette(c,.5)},
/* 1 帶著信來到陌生人家 */
1:c=>{sky(c,['#8fc0c9','#c9dcc4','#f5e2ae','#f9cf8d'],620);glow(c,560,300,460,'255,226,150',.3);clouds(c,[[640,130,260,36,1,'#f3ead2'],[210,90,220,30,2,'#eadfc6'],[1040,220,220,30,5,'#fbeccb']],{salpha:.22});
hills(c,500,30,11,'#b9bd84',['#c9a25c','#b7b277','#d08a4c'],16,70);hills(c,560,22,23,'#97a765',['#c9713a','#d99a44','#a95a34'],9,130,{skip:[60,480]});
layer(c,W,H,q=>{const w=[[60,640],[60,330],[228,190],[396,330],[396,640]];piece(q,[rect(320,170,54,140)],'#8d4536',{seed:40,blur:8});piece(q,[rect(312,160,70,18)],'#a4513f',{seed:41,blur:5});piece(q,[w],'#ecd3a9',{seed:42,blur:14,rough:1.2});piece(q,[[[228,190],[396,330],[396,640],[300,640],[300,250]]],'#dcbf92',{seed:43,blur:2,salpha:.12,rim:.4});
 for(let i=0;i<5;i++)for(const f of[-1,1]){const a=i/5,b=(i+1.25)/5,X=k=>228+f*k*206,Y=k=>160+k*184;piece(q,[[[X(a),Y(a)],[X(b),Y(b)],[X(b)-f*10,Y(b)+34],[X(a)-f*2,Y(a)+40]]],['#a4513f','#b95f49'][(i+(f>0))%2],{seed:50+i+f*7+7,blur:6,sdy:4,rough:1})}
 piece(q,[E(228,300,26)],'#8d5d3e',{seed:70,blur:5});piece(q,[E(228,300,18)],'#ffe39a',{seed:71,blur:2});
 for(const x of[92,304]){piece(q,[rect(x-8,392,76,88)],'#8d5d3e',{seed:72+x,blur:6});piece(q,[rect(x,400,60,72)],'#ffe39a',{seed:73+x,blur:3,tex:.5});piece(q,[rect(x+27,400,6,72)],'#8d5d3e',{seed:74+x,blur:2});piece(q,[rect(x,432,60,6)],'#8d5d3e',{seed:75+x,blur:2});piece(q,[rect(x-12,478,84,12)],'#a77550',{seed:76+x,blur:5})}
 piece(q,[arch(178,440,100,200,50)],'#8d5d3e',{seed:80,blur:7});piece(q,[arch(187,450,82,190,41)],'#54807a',{seed:81,blur:4});piece(q,[rect(224,462,5,178)],'#41665f',{seed:82,blur:2,salpha:.2});piece(q,[E(250,550,6)],'#edc06a',{seed:83,blur:3,rough:.3});piece(q,[rect(164,632,128,18)],'#cbb58d',{seed:84,blur:6});
 const r=rng(90);for(let i=0;i<34;i++){const x=62+r()*60*(1-i/60),y=640-i*9;piece(q,[blob(x,y,11+r()*7,8+r()*5,i+90,.3,20)],['#6f8a4a','#8a9a52','#b5703a'][i%3],{seed:90+i,rough:.5,blur:4,salpha:.35})}},{blur:22,sdy:10,salpha:.5});
hills(c,650,16,37,'#86a05e');
layer(c,W,H,q=>piece(q,[[[182,646],[272,646],[330,700],[400,780],[560,930],[40,930],[90,780],[140,700]]],'#ecd9ae',{seed:95,rough:2,shade:.2}),{blur:10,sdy:4,salpha:.35});grassy(c,884,70,10,46,['#5f7d45','#6d8b4e','#7d9a58'],510);
layer(c,W,H,q=>nuttel(q,800,452,2.98,{feat:{look:-.8}}),{blur:32,sdx:10,sdy:16,salpha:.55,back:'#fff0c4',ba:.3});
layer(c,W,H,q=>{const T=turn(492,700,1,-9),p=(P,k,o)=>piece(q,[T(P)],k,{seed:120+P.length+P[0][0],blur:6,...o});p(rect(-128,-86,256,172),'#f5ead0',{shade:.1});p([[-128,86],[0,-10],[128,86]],'#fbf3df',{salpha:.3});p([[-128,-86],[-128,86],[-14,4]],'#ecdfc0',{salpha:.2,blur:3});p([[128,-86],[128,86],[14,4]],'#e6d7b5',{salpha:.2,blur:3});p([[-128,-86],[128,-86],[8,26],[-8,26]],'#fff8e8',{blur:9,salpha:.45});p(E(0,18,22),'#b23f53',{blur:5});p(E(0,18,14),'#c9596b',{blur:2})},{blur:16,sdy:10});
layer(c,W,H,q=>{hand(q,628,770,3.1,-34,{pose:'grip'});sleeve(q,quad([820,960],[740,890],[652,802]),124,94,'#6a7fa3','#4b5c7c')},{blur:16,sdy:8,salpha:.5});vignette(c,.4)},
/* 2 薇拉打量他 */
2:c=>{sky(c,['#8fc0c9','#c9dcc4','#f5e2ae','#f9cf8d'],560);
glow(c,250,300,420,'255,226,150',.35);
[[180,190,220,34,1,'#f3ead2'],[400,130,200,30,2,'#eadfc6'],[330,270,190,30,5,'#fbeccb']].forEach(([x,y,w,h,s,k])=>piece(c,cloud(x,y,w,h,s),k,{seed:s+40,blur:12,sdy:7,salpha:.22,shade:.12}));
const hill=(y,amp,s,col,trees,n,h0)=>layer(c,700,H,q=>{for(let i=0;i<n;i++){const x=hash(i*7+s)*640,h=h0*(.6+hash(i+s*3)*.8),yy=ridgeY(x,y,amp,s,1/200);piece(q,[ribbon([[x,yy+6],[x,yy-h*.6]],5,3)],'#6b4630',{seed:s+i,blur:3});piece(q,[blob(x,yy-h*.75,h*.42,h*.5,s+i,.2)],trees[i%trees.length],{seed:s+i,rough:1.2,blur:7,salpha:.35})}piece(q,[ridge(-30,730,y,amp,s,H+60)],col,{seed:s,rough:2,blur:8,salpha:.3})},{blur:16,sdy:-3,salpha:.28});
hill(470,24,11,'#b9bd84',['#c9a25c','#b7b277','#d08a4c'],12,60);hill(540,18,23,'#97a765',['#c9713a','#d99a44','#a95a34'],6,120);hill(620,12,37,'#7b9152',[],0,0);
room(c,96,400);
/* 薇拉，窗外的光打在左邊 */
layer(c,W,H,q=>vera(q,772,440,3.05,{look:-.7}),{blur:34,sdx:14,sdy:18,salpha:.6,back:'#ffd9a0',ba:.3});
/* 茶 */
layer(c,W,H,q=>{piece(q,[rect(-30,822,610,120)],'#9c6540',{seed:690,rough:1.2,shade:.3});piece(q,[rect(-30,812,622,18)],'#b97c4f',{seed:691,rough:1,blur:7})},{blur:20,sdy:-4,sdx:6});
layer(c,W,H,q=>cup(q,330,768,2.5),{blur:14,sdy:8});
steam(c,330,690);
vignette(c,.45)},
/* 3 沼澤 */
3:c=>{sky(c,['#173a45','#2b6068','#5d938c','#a9cdb6'],640);stars(c,30,260);moon(c,850,220,96);clouds(c,[[300,170,300,40,1,'#2c5c66'],[1010,310,280,34,2,'#4b7f80'],[620,330,230,26,5,'#5b8f8a'],[190,330,240,30,6,'#4b7f80']]);
const t='#1d4a50',mist=(y,a)=>{c.save();c.filter='blur(16px)';c.fillStyle=`rgba(207,230,214,${a})`;for(const[x,w]of[[250,340],[760,420],[1130,260]]){c.beginPath();c.ellipse(x,y+hash(x)*20,w,24,0,0,7);c.fill()}c.restore()};
hills(c,470,26,11,'#5a918b',['#4a807c'],24,50,{tall:1});mist(500,.4);
layer(c,W,H,q=>{for(const[x,h,f]of[[210,330,1],[1030,290,-1]]){const y=590;piece(q,[ribbon(quad([x,y+30],[x+f*16,y-h*.5],[x-f*10,y-h],20),30,5)],'#255058',{seed:200+x});[[.35,90,-60],[.5,-100,-80],[.66,84,-70],[.8,-60,-60]].forEach(([k,dx,dy],i)=>{const a=[x+f*6,y-h*k];piece(q,[ribbon(quad(a,[a[0]+f*dx*.6,a[1]-4],[a[0]+f*dx,a[1]+dy],14),10,2)],'#255058',{seed:210+i+x,blur:4});piece(q,[ribbon(quad([a[0]+f*dx*.6,a[1]+dy*.3],[a[0]+f*dx*.9,a[1]+dy*.2],[a[0]+f*dx*1.2,a[1]+dy*.4],10),5,1.5)],'#255058',{seed:220+i+x,blur:3})})}},{blur:14,sdy:6,salpha:.35});
hills(c,560,18,23,'#3f7774');mist(590,.35);
const pool=(x,y,w,h,k,s)=>layer(c,W,H,q=>{piece(q,[blob(x,y,w,h,s,.1,90)],k,{seed:s,rough:1,blur:4,shade:.05});piece(q,[blob(x-10,y+5,w*.86,h*.7,s+1,.1,90)],'#bfe0d0',{seed:s+1,rough:1,blur:3,salpha:.15,rim:.4,shade:0});for(let i=0;i<5;i++)piece(q,[E(x-w*.6+i*w*.3,y+(i%2?-1:1)*h*.3,w*.1,2.2)],'#eaf7ea',{seed:s+3+i,rough:.4,salpha:0,rim:0})},{blur:8,sdy:3,salpha:.3});
layer(c,W,H,q=>{hunter(q,900,640,1.75,340,0,1,{tint:'#3d7376',k:.62,eyes:0});hunter(q,745,650,2.1,300,0,1,{tint:'#2f6266',k:.6,eyes:0})},{blur:10,sdy:4,salpha:.35,back:'#d9f0dc',ba:.45});pool(820,652,260,24,'#8fc0b4',400);mist(640,.25);
layer(c,W,H,q=>{hunter(q,486,800,4,380,0,1,{tint:t,k:.55,eyes:0});dog(q,290,790,3,{f:1,tint:t,k:.72})},{blur:16,sdy:8,salpha:.45,back:'#d9f0dc',ba:.5});pool(420,790,330,36,'#7fb4aa',420);mist(770,.22);
grassy(c,820,46,40,190,['#0f272d','#143138','#1a3c42'],520,15);
layer(c,W,H,q=>{for(const[x,h]of[[720,250],[770,190],[1000,280],[210,210],[960,170]]){piece(q,[ribbon(quad([x,900],[x+6,900-h*.5],[x+14,900-h],14),6,3)],'#1a3c42',{seed:560+x,blur:4});piece(q,[E(x+14,900-h,10,30,.06)],'#5a3a2a',{seed:570+x,blur:6})}},{blur:12,sdy:4});vignette(c,.5)},
/* 4 可憐的阿姨 */
4:c=>{dusk(c,820,400,70);layer(c,W,H,q=>dog(q,772,716,2.1,{f:-1,tint:'#2a1638',k:.55}),{blur:8,sdy:4,back:'#ffb27a',ba:.7});grassy(c,730,80,4,24,['#381f4c','#432657','#4f2d60'],500,7);
room(c,670,400,DARK);layer(c,W,H,q=>vera(q,392,470,3.05,{feat:{look:.9,mood:'open',brow:'worry',mouth:'sad'}}),{blur:34,sdx:-8,sdy:18,salpha:.6,back:'#ffbd8a',ba:.35});vignette(c,.45)},
/* 5 阿姨端茶進來 */
5:c=>{dusk(c,330,400,70);room(c,96,400,DARK);layer(c,W,H,q=>aunt(q,786,470,2.95),{blur:34,sdx:12,sdy:18,salpha:.6,back:'#ffbd8a',ba:.35});
layer(c,W,H,q=>{piece(q,[E(470,790,262,36)],'#b9803f',{seed:690,blur:8});piece(q,[E(470,782,262,34)],'#e0ae62',{seed:691,blur:5});piece(q,[E(470,783,232,25)],'#cf9a4d',{seed:692,blur:3,salpha:.2})},{blur:24,sdy:14,salpha:.55});
layer(c,W,H,q=>{cup(q,376,738,2.1);cup(q,560,744,1.8,820)},{blur:12,sdy:7});steam(c,372,676);
layer(c,W,H,q=>{hand(q,728,802,3.05,-56,{pose:'grip',skin:'#fbdcc2',line:'#d08f6c'});sleeve(q,quad([930,1010],[860,900],[755,820]),128,96,'#9a83b7','#75608f','#efe4f2')},{blur:16,sdy:8,salpha:.5});vignette(c,.45)},
/* 6 聊病情，她一直看他背後 */
6:c=>{dusk(c,650,380,66);room(c,430,360,DARK);layer(c,W,H,q=>aunt(q,868,480,2.65,{feat:{mood:'open',look:-1,mouth:'smirk',eye:'#6b7a3a'}}),{blur:30,sdx:8,sdy:16,salpha:.55,back:'#ffbd8a',ba:.3});
layer(c,W,H,q=>nuttel(q,362,496,2.85,{feat:{mood:'open',look:.7,mouth:'scream',brow:'worry'}}),{blur:34,sdx:10,sdy:18,salpha:.6,back:'#ffbd8a',ba:.3});
layer(c,W,H,q=>{hand(q,622,770,2.95,12,{f:-1});sleeve(q,quad([560,990],[616,900],[617,800]),116,88,'#6a7fa3','#4b5c7c')},{blur:16,sdy:8,salpha:.5});vignette(c,.45)},
/* 7 薇拉瞪著窗外 */
7:c=>{sky(c,['#2a2350','#5a3a6e','#a5526c','#d8745c'],900);glow(c,600,620,620,'255,150,110',.35);clouds(c,[[330,180,300,40,1,'#46336c'],[900,240,300,40,2,'#5d3c70'],[250,420,260,32,5,'#8a4a6c'],[960,470,280,34,6,'#a5566a']]);hills(c,700,20,11,'#5a3260',['#4b2a55'],18,60,{tall:1});
const drape=f=>layer(c,W,H,q=>{const X=x=>f>0?x:W-x,cols=['#6d1f34','#8c2a40','#7b2439','#9c3147'];for(let i=0;i<6;i++){const x=-6+i*40;piece(q,[ribbon(quad([X(x),-20],[X(x+40+i*9),420],[X(x-10),930],40),58,50)],cols[i%4],{seed:640+i+(f>0?0:20),rough:1.4,blur:11,sdx:f*5,sdy:4,salpha:.5,shade:.28})}},{blur:30,sdx:f*12,sdy:10,salpha:.65});drape(1);drape(-1);
layer(c,W,H,q=>vera(q,600,452,3.4,{mood:'wide',skin:'#f1d6c4',skin2:'#dcb7a2',feat:{look:0}}),{blur:36,sdy:18,salpha:.6,back:'#ff9f86',ba:.4});
layer(c,W,H,q=>{for(const f of[1,-1]){const X=x=>600+(x-600)*f,k={pose:'flat',f,skin:'#f1d6c4',line:'#c99a84'};hand(q,X(400),738,3.7,12*f,k);sleeve(q,quad([X(300),980],[X(360),880],[X(393),772]),132,108,'#b23a50','#86253a','#fbf1dc')}},{blur:18,sdy:9,salpha:.5});vignette(c,.5)},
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
const cast=(x,y,w,l)=>{c.save();c.filter='blur(7px)';c.fillStyle='rgba(20,8,36,.5)';c.beginPath();c.moveTo(x-w,y);c.lineTo(x+w,y);c.lineTo(600+(x-600)*1.35+w*1.8,y+l);c.lineTo(600+(x-600)*1.35-w*1.8,y+l);c.fill();c.restore()};
cast(352,690,34,120);cast(850,684,32,120);
layer(c,W,H,q=>{hunter(q,352,694,2.75,300,0,-1);hunter(q,850,688,2.6,340)},{blur:12,sdy:6,salpha:.4,back:'#ffb27a',ba:.7});
cast(600,768,56,120);
layer(c,W,H,q=>hunter(q,600,772,4.1,380,1),{blur:18,sdy:8,salpha:.5,back:'#ffc98c',ba:.75});
/* 小獵犬 */
cast(752,780,44,70);
layer(c,W,H,q=>dog(q,728,784,2.9),{blur:12,sdy:6,back:'#ffc98c',ba:.6});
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
vignette(c)},
/* 9 逃 */
9:c=>{sky(c,['#151a40','#2b3468','#5a5088','#8d6a92'],800);stars(c,90,430);clouds(c,[[230,300,260,34,1,'#39407a'],[520,170,220,28,5,'#323a72']]);hills(c,600,20,11,'#2f3763',['#283058'],18,60,{tall:1});
layer(c,W,H,q=>{piece(q,[rect(690,60,560,900)],'#57415f',{seed:40,rough:1.4,shade:.25});const r=rng(44);for(let i=0;i<46;i++){const x=690+r()*500,y=80+r()*720;if(x>690&&x<1130&&y>90)continue;piece(q,[rect(x,y,54,24)],r()<.5?'#4b3853':'#644c6d',{seed:50+i,rough:1,blur:3,salpha:.3,shade:.1})}
 piece(q,[rect(734,110,356,760)],'#e6cfa0',{seed:41,blur:10,cut:[rect(762,138,300,740)]})},{blur:26,sdx:-8,sdy:12});
c.save();c.beginPath();c.rect(762,138,300,740);c.clip();sky(c,['#ffd877','#f7c765','#eea94f'],880);piece(c,[rect(762,700,300,200)],'#b9773f',{seed:42});piece(c,[rect(800,210,90,120)],'#d9a24c',{seed:43,blur:5});piece(c,[rect(812,222,66,96)],'#a3b6a0',{seed:44,blur:2});c.restore();glow(c,900,480,420,'255,205,120',.3);
layer(c,W,H,q=>{piece(q,[[[1060,136],[1200,60],[1200,940],[1060,870]]],'#8a4a35',{seed:45,shade:.25});for(const[a,b]of[[200,440],[520,800]])piece(q,[[[1090,a],[1172,a-40],[1172,b+20],[1090,b]]],'#9d5a42',{seed:46+a,blur:5});piece(q,[E(1080,500,10)],'#edc06a',{seed:49,blur:5})},{blur:20,sdx:10,sdy:10});
layer(c,W,H,q=>{piece(q,[ridge(-30,W+30,800,16,60,H+60)],'#6b628f',{seed:60,rough:2});const r=rng(61);for(let i=0;i<60;i++)piece(q,[E(r()*W,820+r()*80,5+r()*8,3+r()*3)],r()<.5?'#8a81ab':'#57507a',{seed:62+i,rough:.6,blur:2,salpha:.3})},{blur:14,sdy:-4});
layer(c,W,H,q=>{const L=quad([452,930],[250,860],[262,690],20).concat(quad([262,690],[268,590],[292,524],14).slice(1)),X=L.map(([a,b])=>[1192-a,b]),k={skin:'#eee0cc'};
 piece(q,[ribbon([[178,640],[372,240]].concat(quad([372,240],[404,170],[362,148],12).slice(1),quad([362,148],[318,134],[300,186],12).slice(1)),20,18)],'#a9764c',{seed:70,blur:8});
 sleeve(q,L,150,98,'#5f7396','#4b5c7c');sleeve(q,X,150,98,'#5f7396','#4b5c7c','#f4eddc',940);hand(q,298,496,3.3,6,{pose:'grip',...k});hand(q,894,496,3.3,-8,{f:-1,...k})},{blur:20,sdy:10,salpha:.5,back:'#ffdf9c',ba:.25});
layer(c,W,H,q=>nuttel(q,596,478,3,{skin:'#f0e2ce',feat:{mood:'wide',brow:'up',mouth:'scream',blush:0}}),{blur:32,sdy:16,salpha:.55,back:'#ffdf9c',ba:.35});
layer(c,W,H,q=>{const T=turn(960,170,3,22),p=(P,k,o)=>piece(q,[T(P)],k,{seed:80+P.length,blur:8,...o});p(PAPER.path('M-22 0 Q-24 -32 0 -32 Q24 -32 22 0 Q0 8 -22 0Z'),'#2a2045');p(PAPER.path('M8 -31 Q24 -28 22 0 Q14 4 6 4Z'),'#1b1430',{salpha:.2});p(PAPER.path('M-22 0 Q0 8 22 0 V-8 Q0 0 -22 -8Z'),'#b23f53');p(PAPER.path('M-40 6 Q-28 -4 -22 0 Q0 9 22 0 Q30 -4 40 6 Q0 22 -40 6Z'),'#352a55')},{blur:18,sdy:14});
for(const[x,y,w]of[[176,250,110],[190,330,70],[180,420,50]])piece(c,[ribbon([[x,y],[x+w,y-4]],9,3)],'#cfd6ee',{seed:x+y,rough:.6,blur:5});vignette(c,.45)},
/* 10 腳踏車栽進樹籬 */
10:c=>{sky(c,['#151a40','#2b3468','#4f5088','#8a74a0'],760);stars(c,80,400);moon(c,262,220,86);clouds(c,[[520,150,260,34,1,'#39407a'],[180,370,240,28,5,'#4a4a82'],[960,130,240,32,2,'#323a72']]);
hills(c,520,26,11,'#3a4472',['#323b66'],22,56,{tall:1});hills(c,590,18,23,'#2c3a55',['#25324b'],12,80,{skip:[90,420]});
layer(c,W,H,q=>{piece(q,[ridge(-30,W+30,690,20,37,H+60)],'#767ba5',{seed:37,rough:2});piece(q,[ridge(-30,W+30,800,12,41,H+60)],'#666a94',{seed:41,rough:2,blur:4,salpha:.2});const r=rng(66);for(let i=0;i<40;i++)piece(q,[E(r()*700,740+r()*150,5+r()*7,3+r()*2)],r()<.5?'#8d92ba':'#5b5f88',{seed:66+i,rough:.5,blur:2,salpha:.3})},{blur:16,sdy:-4});
layer(c,W,H,q=>{const p=(P,k,o)=>piece(q,[at(306,690,2.1)(P)],k,{seed:90+Math.round(P[0][0]*3+P[0][1]),rough:.6,blur:5,...o}),l=(a,w,v,k)=>p(ribbon(a,w,v),k);l([[4,-46],[24,-30],[16,-6]],11,7,'#3d4c6a');l([[-2,-46],[-24,-34],[-44,-46]],11,7,'#4b5c7c');p(E(18,-3,8,4),'#1b1430');p(E(-46,-50,4,8),'#1b1430');l([[-4,-78],[-26,-70],[-34,-88]],8,6,'#4b5c7c');p([[-10,-84],[10,-86],[14,-60],[8,-42],[-10,-42]],'#5f7396');l([[8,-80],[30,-86],[38,-104]],8,6,'#6f84a8');p(E(-35,-92,4.5),'#f7d8bd');p(E(39,-108,4.5),'#f7d8bd');p(E(2,-98,12,13),'#f7d8bd',{tex:.4});p(PAPER.path('M-12 -98 Q-14 -114 -6 -114 L-2 -118 L4 -113 L10 -117 Q17 -108 14 -97 Q8 -106 0 -104 Q-8 -106 -12 -98Z'),'#7d4a2b')},{blur:12,sdy:6,back:'#f5e8c2',ba:.35});
for(const[x,y,w]of[[394,560,80],[406,600,56],[394,640,70]])piece(c,[ribbon([[x,y],[x+w,y-3]],3,8)],'#cfd6ee',{seed:x+y,rough:.6,blur:4});
const bushes=(list,cols,lf,s)=>layer(c,W,H,q=>{const r=rng(s);list.forEach(([x,y,a,b],i)=>{piece(q,[blob(x,y,a,b,s+i,.16)],cols[i%cols.length],{seed:s+i,rough:1.4,blur:12,sdy:7,salpha:.45,shade:.28});for(let k=0;k<16;k++){const t=r()*6.28,d=Math.sqrt(r()),u=x+Math.cos(t)*a*d*.95,v=y+Math.sin(t)*b*d*.95,g=r()*6.28,z=17+r()*9;piece(q,[leaf(u,v,z*1.2,z*.28,g)],lf[k%lf.length],{seed:s+i*20+k,rough:.4,blur:3,salpha:.4,rim:.6})}})},{blur:20,sdy:6});
bushes([[760,640,130,120],[900,560,150,130],[1060,570,150,140],[1170,640,120,140],[960,700,260,150]],['#2a5443','#2f5a48','#264d3e'],['#4c8562','#3f7558','#5c9670'],1300);
layer(c,W,H,q=>{const leg=(a,k,d,f)=>{piece(q,[ribbon(a,88,60)],k,{seed:100+f,rough:1.2,blur:10});piece(q,[ribbon(a.map(([x,y])=>[x+16*f,y+6]),30,22)],d,{seed:104+f,blur:3,salpha:.2,rim:.4})},shoe=(x,y,r)=>{const T=turn(x,y,3,r);piece(q,[T(E(0,-3,9,8))],'#f4eddc',{seed:110+x,blur:4});piece(q,[T(PAPER.path('M-10 -8 L10 -8 L11 -16 Q22 -18 30 -14 Q32 -24 18 -26 Q2 -30 -9 -26Z'))],'#3a241c',{seed:111+x,blur:8});piece(q,[T(PAPER.path('M-9 -26 Q2 -30 18 -26 Q32 -24 30 -14 L34 -16 Q36 -28 18 -31 Q0 -35 -10 -31Z'))],'#1d120e',{seed:112+x,blur:3})};
 leg(quad([865,640],[825,460],[776,300],20),'#a83248','#86253a',-1);shoe(771,284,-10);leg(quad([915,640],[900,480],[908,415],14).concat([[918,366]]),'#b83f55','#8a273c',1);shoe(921,354,12)},{blur:18,sdy:9,salpha:.5,back:'#f5e8c2',ba:.3});
layer(c,W,H,q=>{const k='#efe4c8',o={rough:.7,blur:5},bar=(a,b,w=11)=>piece(q,[ribbon([a,b],w,w)],k,{seed:130+Math.round(a[0]+b[1]),...o}),wh=(x,y)=>{for(let i=0;i<8;i++){const t=i*Math.PI/8+.2;piece(q,[ribbon([[x-Math.cos(t)*96,y-Math.sin(t)*96],[x+Math.cos(t)*96,y+Math.sin(t)*96]],2.4,2.4)],'#cfc4a4',{seed:140+i,rough:.3,blur:2,salpha:.3,rim:.3})}const g=ring(x,y,108,16);piece(q,g.P,'#3b3350',{seed:150+x,cut:g.cut,...o});const h=ring(x,y,93,6);piece(q,h.P,k,{seed:151+x,cut:h.cut,...o,rough:.4});piece(q,[E(x,y,11)],'#d8a24c',{seed:152+x,blur:4})};
 wh(520,740);wh(770,752);bar([520,740],[590,618]);bar([590,618],[720,618]);bar([720,618],[770,752]);bar([590,618],[640,744]);bar([640,744],[720,618]);bar([520,740],[640,744]);bar([590,624],[574,574]);bar([720,618],[708,560]);piece(q,[PAPER.path('M536 560 Q580 552 616 566 Q610 582 580 580 Q548 582 536 560Z')],'#8a4a35',{seed:160,blur:6});piece(q,[ribbon(quad([708,562],[690,536],[652,548],12),12,12)],'#d8a24c',{seed:161,blur:5});piece(q,[E(640,744,20)],'#d8a24c',{seed:162,blur:5});piece(q,[E(728,590,17)],'#ffe39a',{seed:163,blur:5})},{blur:16,sdy:9,salpha:.5});
bushes([[905,690,170,80],[800,830,130,90],[960,800,170,120],[1130,810,140,130]],['#3f7558','#37694f'],['#5c9670','#6aa37c','#4c8562'],1500);grassy(c,884,70,6,40,['#26354f','#2c3d59','#33466a'],510);
{const r=rng(171);for(let i=0;i<12;i++){const x=740+r()*330,y=170+r()*330,g=r()*6.28,z=22;piece(c,[leaf(x,y,z*1.25,z*.3,g)],['#5c9670','#6aa37c','#4c8562'][i%3],{seed:171+i,rough:.4,blur:6,sdy:6})}}vignette(c,.45)},
/* 11 姨丈一臉疑惑 */
11:c=>{dusk(c,400,390,66);layer(c,W,H,q=>hunter(q,268,740,2.9,300,0,-1,{tint:'#3a2a3c',k:.4,eyes:0}),{blur:10,sdy:5,back:'#ffb27a',ba:.6});grassy(c,744,80,4,24,['#381f4c','#432657','#4f2d60'],500,7);
room(c,96,380,{wall:'#6d4a5c',stripe:'#795467',wood:'#4a2f34',edge:'#7a5044'});
layer(c,W,H,q=>dog(q,330,872,3.9),{blur:16,sdy:8,back:'#ffc98c',ba:.35});
layer(c,W,H,q=>uncle(q,742,470,3,{feat:{look:-.5}}),{blur:34,sdx:12,sdy:18,salpha:.6,back:'#ffbd8a',ba:.35});
layer(c,W,H,q=>{hand(q,812,742,3.2,-52,{pose:'grip',skin:'#e9b08a',line:'#b87650'});sleeve(q,quad([1080,1000],[980,860],[838,762]),134,100,'#7d7a4d','#585631','#e9dcc0')},{blur:16,sdy:8,salpha:.5});
/* 白色外套搭在手臂上，下襬有泥 */
layer(c,W,H,q=>{const p=(d,k,o)=>piece(q,[PAPER.path(d)],k,{seed:180+d.length,rough:1.3,blur:10,...o});p('M862 716 Q960 742 1046 850 L1060 940 H846 Q858 820 862 716Z','#f7f1e2',{shade:.2});p('M900 728 L902 940 H872 L884 722Z','#e4dac4',{salpha:.2,blur:3});p('M944 752 L964 940 H934 L926 742Z','#ddd2ba',{salpha:.2,blur:3});p('M992 790 L1022 940 H994 L976 776Z','#e4dac4',{salpha:.2,blur:3});p('M856 712 Q960 734 1054 852 L1036 872 Q950 772 852 744Z','#fffaf0',{salpha:.35});for(const[x,y,r]of[[870,880,11],[920,888,14],[976,876,10],[1008,892,12]])piece(q,[blob(x,y,r,r*.7,x,.3,24)],'#6b4a30',{seed:x,rough:.4,blur:2,salpha:.25})},{blur:18,sdy:10});vignette(c,.45)},
/* 12 說故事的人：泡泡裡是她編的墓園 */
12:c=>{piece(c,[rect(-30,-30,1260,960)],'#8a5052',{seed:601,shade:.2});for(let i=0;i<17;i++)piece(c,[rect(-8+i*76,-20,34,800)],'#965a5a',{seed:610+i,rough:.8,blur:2,salpha:.2,rim:.4,shade:.2});glow(c,420,360,620,'255,190,120',.28);
layer(c,W,H,q=>{piece(q,[rect(-30,770,1260,170)],'#54302c',{seed:680,rough:1.2,shade:.25});piece(q,[rect(-30,758,1260,20)],'#7a4a3e',{seed:681,rough:1,blur:8})},{blur:16,sdy:-4});
const hole=[E(400,330,232,168,0,80)],I=PAPER.mk(W,H),i=I.getContext('2d');sky(i,['#141a44','#2a3570','#5b5f98'],520);i.save();stars(i,120,300,31);moon(i,520,240,38);hills(i,390,14,11,'#2f3a68',['#27315a'],30,44,{tall:1});hills(i,430,8,23,'#26304f');
layer(i,W,H,q=>{const st=(x,y,s,k)=>{piece(q,[arch(x-26*s,y-78*s,52*s,78*s,26*s)],k,{seed:x,blur:6});for(const P of[rect(x-3*s,y-62*s,6*s,30*s),rect(x-11*s,y-54*s,22*s,6*s)])piece(q,[P],'#5d6680',{seed:x+1,rough:.4,blur:1,salpha:.2,rim:.3})};st(262,440,.8,'#7f88a5');st(566,436,.8,'#7f88a5');st(400,424,1.1,'#a3abc2')},{blur:8,sdy:4});
piece(i,[E(400,456,92,20)],'#6d4a3a',{seed:33,blur:6});piece(i,[E(400,455,78,14)],'#120d1e',{seed:34,blur:2,shade:0});piece(i,[E(400,450,24,22)],'#f0d2b6',{seed:37,blur:4});piece(i,[PAPER.path('M372 440 Q370 420 380 418 L386 410 L394 417 L402 409 L410 417 L420 411 Q430 420 428 440 Q414 430 400 434 Q386 430 372 440Z')],'#7d4a2b',{seed:35,blur:4});for(const x of[389,411]){i.fillStyle='#fffdf4';i.beginPath();i.arc(x,444,7.5,0,7);i.fill();i.fillStyle='#1b1430';i.beginPath();i.arc(x,445,3,0,7);i.fill()}piece(i,[E(400,466,84,9)],'#7d5744',{seed:36,blur:4});
layer(i,W,H,q=>{const o={tint:'#2a1c30',k:.5};dog(q,266,482,1.8,o);dog(q,538,480,1.8,{...o,f:-1});dog(q,330,502,1.2,{...o,k:.6})},{blur:6,sdy:4,back:'#f5e8c2',ba:.5});i.restore();
c.save();c.beginPath();hole[0].forEach((p,n)=>n?c.lineTo(...p):c.moveTo(...p));c.clip();c.drawImage(I,0,0);c.restore();
layer(c,W,H,q=>{const P=[];for(let n=0;n<13;n++){const a=n/13*6.283;P.push(E(400+Math.cos(a)*226,330+Math.sin(a)*164,72+hash(n)*18,60+hash(n+9)*14))}P.push(E(400,330,250,188));piece(q,P,'#f6ecd2',{seed:20,rough:1.4,cut:hole,shade:.15});piece(q,[E(604,556,25,22)],'#f6ecd2',{seed:21,blur:8});piece(q,[E(640,598,13,11)],'#f6ecd2',{seed:22,blur:6})},{blur:28,sdx:5,sdy:16,salpha:.6});
layer(c,W,H,q=>vera(q,846,490,2.95,{look:-.4}),{blur:34,sdx:12,sdy:18,salpha:.6,back:'#ffd9a0',ba:.3});vignette(c,.45)},
/* 13 最後 */
13:c=>{sky(c,['#151a40','#2b3468','#5a5890'],640);stars(c,120,440);moon(c,720,280,62);clouds(c,[[500,370,220,26,5,'#3c4580']]);hills(c,540,22,11,'#34406f',['#2c3762'],24,50,{tall:1});hills(c,600,14,23,'#2a3560');hills(c,660,10,37,'#20294c');
room(c,360,480,{wall:'#2f2b56',stripe:'#37335f',wood:'#2a2038',edge:'#45334a'});
layer(c,W,H,q=>{piece(q,[rect(290,760,620,60)],'#7a5038',{seed:690,rough:1.2,shade:.3});piece(q,[rect(276,744,648,24)],'#9c6844',{seed:691,rough:1,blur:7})},{blur:20,sdy:10});
layer(c,W,H,q=>{cup(q,700,704,2);bow(q,460,708,2.7,-8)},{blur:14,sdy:8,back:'#f5e8c2',ba:.35});glow(c,600,560,420,'200,210,255',.12);vignette(c,.5)}
};
}

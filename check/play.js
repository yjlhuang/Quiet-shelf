/* 檢查 AVG 版：錄音有沒有跟著英文重錄、難字有沒有解釋，再用各種螢幕把每個選項都玩過一遍，
   看字、選項、按鈕有沒有超出畫面。node check/play.js；加資料夾名稱會順便存截圖。 */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),SHOTS=process.argv[2],T={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',webp:'image/webp',mp3:'audio/mpeg'};
const json=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8')),play=json('play/clause-five.json'),said=json(`audio/${play.id}-play/said.json`);
let bad=0;const fail=(...m)=>{bad++;console.log('FAIL',...m)};
const glossary={...json(play.book).glossary,...play.glossary},plain=s=>s.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g,'$1').replace(/^…/,'');
const lines=play.scenes.flatMap(s=>s.lines),number=Object.fromEntries(lines.filter(l=>l.clause).map(l=>[l.clause,l.number.en])),want={};
for(const l of lines){
  if(l.choice)for(const o of l.options){want[o.id]=o;want[o.id+'-reply']=o.reply;want[o.id+'-clause']={en:number[l.choice]+': '+o.clause.en,zh:o.clause.zh}}
  else if(!l.clause)want[l.id]=l}
for(const [id,l] of Object.entries(want)){
  if(!l.zh)fail(id,'漏了中文');
  if(said[id]?.[1]!==plain(l.en)||!fs.existsSync(path.join(ROOT,`audio/${play.id}-play/${id}.mp3`)))fail(id,'要重錄：python voice/play.py '+play.id);
  for(const m of l.en.matchAll(/\|([^\]]+)\]\]/g))if(!glossary[m[1]])fail(id,'難字沒有解釋：'+m[1])}
for(const s of play.scenes)for(const f of [s.image,s.image.replace(/\.webp$/,'-soft.webp')])if(!fs.existsSync(path.join(ROOT,f)))fail('找不到圖',f);

const SIZES=[[390,664],[375,500],[360,560],[430,820],[320,460],[820,1000],[844,320],[1536,864]];
const server=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404).end();return}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});fs.createReadStream(f).pipe(r)});
server.listen(0,async()=>{
  const b=await chromium.launch();
  await Promise.all(SIZES.map(async([width,height])=>{
    const at=width+'x'+height,c=await b.newContext({viewport:{width,height},reducedMotion:'reduce'}),p=await c.newPage();
    p.on('pageerror',e=>fail(at,e.message));
    await p.goto(`http://localhost:${server.address().port}/play.html`);await p.click('#go:enabled');
    const fits=async where=>{const out=await p.evaluate(()=>[...document.querySelectorAll('#box :is(p,b,h2,button,[data-id]),header>button,#meter,#meter p')].filter(e=>e.offsetWidth&&e.textContent).filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||e.closest('header,button')&&e.scrollWidth>e.clientWidth+1}).map(e=>e.id||e.textContent.slice(0,20)));
      const hit=await p.evaluate(()=>{const a=document.querySelector('#name:not(:empty)')||document.querySelector('#options:not([hidden]) [data-id]')||document.querySelector('#say');return a.getBoundingClientRect().top<document.querySelector('header').getBoundingClientRect().bottom});
      if(out.length||hit)fail(at,where,out.length?'超出畫面：'+out:'疊到上面的高冷值')};
    for(let round=0;round<3;round++){
      let n=0;
      for(;n<90;n++){
        if(await p.isVisible('#end'))break;
        if(await p.isVisible('#options')){
          await fits('選項');await p.click('#peek');await fits('選項加中文');if(SHOTS&&!round)await p.screenshot({path:`${SHOTS}/${at}-${n}.png`});await p.waitForTimeout(460);
          await p.locator('#options [data-id]').nth(round).click({position:{x:8,y:8}});continue}
        if(!await p.isVisible('#next')){await p.waitForTimeout(200);continue}
        const en=(await p.textContent('#en')).slice(0,24);
        await p.click('#peek');await fits(en);if(SHOTS&&!round)await p.screenshot({path:`${SHOTS}/${at}-${n}.png`});
        if(/shattered/.test(await p.textContent('#en'))&&await p.textContent('#cool')!=='0%')fail(at,'破功時高冷值沒有歸零');
        await p.click('#next')}
      const got=await p.textContent('#end h3').catch(()=>'沒有走到結局');
      if(!got.endsWith(`${(round+1)*3}/9`))fail(at,'收集數不對：'+got);
      if(SHOTS&&!round)await p.screenshot({path:`${SHOTS}/${at}-end.png`});
      if(round<2)await p.click(round?'#restart':'#end [data-n]')}
    // 玩到一半離開：接著玩要回到同一句；換小說版要翻開那本書，再從封面換回來
    await p.click('#restart');for(let i=0;i<4;i++)await p.click('#next');const mid=await p.textContent('#en');
    await p.click('#menu');await p.click('#panel [data-to=novel]');await p.waitForSelector('#reader:not([hidden])');
    await p.click('.page.on [data-way=play]');await p.click('#resume');if(await p.textContent('#en')!==mid)fail(at,'接著玩沒有回到剛剛那句');
    await p.click('#menu');await p.click('#panel [data-to=shelf]');await p.waitForSelector('.slot.ready');if(await p.isVisible('#reader'))fail(at,'沒有回到書架');
    console.log('玩完',at);await c.close()}));
  await b.close();server.close();console.log(bad?`${bad} 個地方有問題`:'每個選項都玩得到結局，字和按鈕都在畫面裡');process.exit(bad?1:0)});

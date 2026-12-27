/* 檢查「一頁一面」：每本能讀的書和試讀版、每一頁、三種語言、各種手機大小。npm run check 會先跑 books.js 再跑這個。
   標準字級：每一頁都不能被切到、不能捲動，只有很矮的手機畫面（高度 500 以下）開中英對照時可以輕微上下滑。放大字級：放不下的頁可以上下滑，但一定要滑得到最後一行。 */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),T={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',webp:'image/webp',mp3:'audio/mpeg'};
const SIZES=[[390,621],[375,500],[360,560],[393,740],[430,820],[320,460],[820,1000],[1280,720],[1536,864],[844,320]];
const DRAFTS=path.join(ROOT,'books/drafts'),VISITS=['',...(fs.existsSync(DRAFTS)?fs.readdirSync(DRAFTS).filter(f=>f.endsWith('.json')).map(f=>'?draft='+f.slice(0,-5)):[])];
const server=http.createServer((q,r)=>{const u=q.url.split('?')[0],f=path.join(ROOT,u==='/'?'index.html':decodeURIComponent(u));if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404).end();return}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});fs.createReadStream(f).pipe(r)});
server.listen(0,async()=>{
  const url='http://localhost:'+server.address().port+'/',b=await chromium.launch();let bad=0;
  const visit=async(width,height,query)=>{
    const c=await b.newContext({viewport:{width,height},reducedMotion:'reduce'}),p=await c.newPage();await p.goto(url+query);await p.waitForSelector('.slot');await p.waitForTimeout(1500);
    const say=(ok,m)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',width+'x'+height,query,m)};
    p.on('pageerror',e=>say(false,e.message));
    const scroll=()=>p.evaluate(()=>[document.documentElement,document.body,document.getElementById('room'),document.getElementById('desk')].some(e=>e.clientHeight&&['auto','scroll'].includes(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+1));
    if(!query)say(!(await scroll())&&await p.evaluate(()=>[...document.querySelectorAll('.slot,.tag')].every(s=>{const r=s.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth})),'書架');
    const books=query?['book-'+query.split('=')[1]]:await p.$$eval('.slot.ready',s=>s.map(x=>x.id));
    for(const id of books){
      await p.click('#'+id);await p.waitForSelector('#reader:not([hidden])');await p.waitForTimeout(500);
      for(const size of [0,1,2]){
        await p.click('#aa');await p.click(`[data-size="${size}"]`);await p.click('#aa');
        for(const l of ['both','zh','en']){await p.click('#l-'+l);
          const r=await p.evaluate(()=>{const B=document.getElementById('book').getBoundingClientRect(),cut=[];let tall=0;
            document.querySelectorAll('.page').forEach((g,i)=>{const t=g.classList.contains('tall');if(t){tall++;g.scrollTop=1e5}
              const seen=[...g.querySelectorAll('.text>*')].map(e=>e.getBoundingClientRect()).filter(q=>q.height);
              if(seen.some(q=>q.right>B.right+1||q.left<B.left||(!t&&q.top<B.top))||seen.at(-1)?.bottom>B.bottom+1)cut.push(i);g.scrollTop=0});
            const inside=e=>{const n=e.getBoundingClientRect();return n.right<=innerWidth+1&&n.left>=0&&n.bottom<=innerHeight+1&&n.top>=0};
            return{cut,tall,bars:[...document.querySelectorAll('#reader nav button,#reader header>button,.lang button')].every(inside),px:getComputedStyle(document.querySelector('p.en')).fontSize}});
          say(!r.cut.length&&r.bars&&(size||!r.tall||(width<430&&height<=500&&l==='both'))&&!(await scroll()),`${id} ${l} ${['標準','大','特大'][size]} ${r.px}${r.tall?` 可滑 ${r.tall} 頁`:''}${r.cut.length?' 被切到的頁：'+r.cut:''}${r.bars?'':' 按鈕超出畫面'}`)}
      }
      await p.click('#shut');await p.waitForTimeout(600)}
    await c.close();
  };
  await Promise.all(SIZES.map(async s=>{for(const q of VISITS)await visit(...s,q)}));
  await b.close();server.close();console.log(bad?`${bad} 個地方有問題`:'標準字級都是一頁一面，放大後每一行都滑得到');process.exit(bad?1:0)});

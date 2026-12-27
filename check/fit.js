/* 檢查「一頁一面、不能捲動」：每本能讀的書、每一頁、三種語言、各種手機大小。npm run check 會先跑 books.js 再跑這個 */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),T={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',webp:'image/webp'};
const SIZES=[[390,621],[375,500],[360,560],[430,740],[320,460],[820,1000],[1280,720],[844,320]];
const server=http.createServer((q,r)=>{const f=path.join(ROOT,q.url==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404).end();return}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});fs.createReadStream(f).pipe(r)});
server.listen(0,async()=>{
  const url='http://localhost:'+server.address().port+'/',b=await chromium.launch();let bad=0;
  await Promise.all(SIZES.map(async([width,height])=>{
    const p=await (await b.newContext({viewport:{width,height}})).newPage();await p.goto(url);await p.waitForTimeout(1500);
    const say=(ok,m)=>{if(!ok)bad++;console.log(ok?'ok  ':'FAIL',width+'x'+height,m)};
    const scroll=()=>p.evaluate(()=>[document.documentElement,document.body,document.getElementById('room'),document.getElementById('desk')].some(e=>e.clientHeight&&['auto','scroll'].includes(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+1));
    say(!(await scroll())&&await p.evaluate(()=>[...document.querySelectorAll('.slot,.tag')].every(s=>{const r=s.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth})),'書架');
    for(const id of await p.$$eval('.slot.ready',s=>s.map(x=>x.id))){
      await p.click('#'+id);await p.waitForSelector('#reader:not([hidden])');await p.waitForTimeout(700);
      for(const l of ['both','zh','en']){await p.click('#l-'+l);
        const r=await p.evaluate(()=>{const B=document.getElementById('book').getBoundingClientRect(),cut=[];document.querySelectorAll('.page').forEach((g,i)=>{for(const e of g.querySelectorAll('.text>*')){const q=e.getBoundingClientRect();if(q.height&&(q.bottom>B.bottom||q.top<B.top||q.right>B.right+1)){cut.push(i);break}}});const n=document.querySelector('#reader nav').getBoundingClientRect();return{cut,nav:n.bottom<=innerHeight+1,px:getComputedStyle(document.querySelector('p.zh')).fontSize}});
        say(!r.cut.length&&r.nav&&!(await scroll()),`${id} ${l} 字級 ${r.px}${r.cut.length?' 被切到的頁：'+r.cut:''}`)}
      await p.click('#shut');await p.waitForTimeout(2200)}
  }));
  await b.close();server.close();console.log(bad?`${bad} 個地方有問題`:'全部都是一頁一面');process.exit(bad?1:0)});

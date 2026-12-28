/* 檢查每本書的 JSON：漏翻譯、少圖、難字沒解釋、英文改了沒重錄、格式寫錯。npm run check 會先跑這個。
   想檢查別的資料夾：node check/books.js <資料夾> */
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..')),DIR=path.join(ROOT,'books');
let bad=0,warn=0;
const fail=(where,m)=>{bad++;console.log('FAIL',where,m)},hint=(where,m)=>{warn++;console.log('注意',where,m)};
const has=v=>typeof v==='string'&&v.trim()!=='';
const read=f=>{try{return JSON.parse(fs.readFileSync(path.join(DIR,f),'utf8'))}catch(e){fail(f,'讀不進來：'+e.message);return null}};
const HAN=/[\u4e00-\u9fff]/,MARK=/\[\[([^|\[\]]+)\|([^|\[\]]+)\]\]/g,plain=s=>s.replace(MARK,'$1').replace(/\*([^*]+)\*/g,'$1');

function pair(where,name,t){
  if(!has(t?.zh))fail(where,name+' 漏了中文');else if(!HAN.test(t.zh))fail(where,name+' 的中文欄裡沒有中文：'+t.zh);
  if(!has(t?.en))fail(where,name+' 漏了英文');else if(HAN.test(t.en))fail(where,name+' 的英文欄裡有中文：'+t.en);
  for(const s of [t?.zh,t?.en])if(has(s)&&/<\/?[a-z]/i.test(s))fail(where,name+' 有 HTML 標籤，這裡只能放純文字：'+s);
}
function image(where,src){
  if(!has(src))fail(where,'沒有圖');else if(!fs.existsSync(path.join(ROOT,src)))fail(where,'找不到圖 '+src);
}
function check(file){
  const b=read(file);if(!b)return;
  const before=bad;
  if(b.schemaVersion!==1)fail(file,'schemaVersion 要是 1');
  if(b.id!==path.basename(file,'.json'))fail(file,`id「${b.id}」要跟檔名一樣`);
  for(const k of ['storyId','author'])if(!has(b[k]))fail(file,'少了 '+k);
  if(b.level!==null&&![1,2,3,4,5].includes(b.level))fail(file,'level 要是 1 到 5，還沒定就寫 null');
  if(!Array.isArray(b.tags)||!b.tags.every(has))fail(file,'tags 要是一串文字');
  for(const k of ['edge','title','halo','font'])if(!has(b.style?.[k]))fail(file,'style 少了 '+k);
  pair(file,'書名',b.title);pair(file,'吊胃口的句子',b.hook);image(file+' 封面',b.cover);
  if(!Array.isArray(b.pages)){fail(file,'少了 pages（還沒寫就放 []）');return}

  const glossary=b.glossary||{},used=new Set();
  // 錄音旁邊的 said.json 記著每個檔案念了什麼
  const said={};let silent=0;
  b.pages.forEach((p,i)=>{
    const where=`${file} 第 ${i} 頁`,first=i===0,last=i===b.pages.length-1;
    if(p.type!==undefined&&!['cover','end'].includes(p.type))fail(where,'不認得的 type：'+p.type);
    if(first!==(p.type==='cover'))fail(where,'第 0 頁要是封面，而且只能有一頁封面');
    if(last!==(p.type==='end'))fail(where,'最後一頁要是 end，而且只能有一頁 end');
    image(where,p.image?.src);if(!has(p.image?.alt))fail(where,'圖片沒有文字說明 alt');
    if(b.portrait&&p.image?.src)image(where,p.image.src.replace(/\.webp$/,'-soft.webp'));
    for(const s of p.knock||[])image(where+' 敲門動畫',s);
    if(p.pulse){image(where+' 心跳暗角',p.pulse.image);if(!(p.pulse.bpm>0&&p.pulse.bpm<=120&&p.pulse.beats>0))fail(where,'pulse 要有 bpm（最多 120，再快會太閃）和 beats')}
    if(p.heading)pair(where,'小標題',p.heading);
    if(p.quoteZh!==undefined&&!HAN.test(p.quoteZh))fail(where,'quoteZh 要是中文');
    if(p.type==='end'){if(!has(p.credit))fail(where,'少了出處 credit');if(!p.segments)return}
    if(!p.segments?.length){fail(where,'沒有句子');return}
    p.segments.forEach((s,n)=>{
      pair(where,`第 ${n+1} 句`,s);
      for(const t of [s.zh,s.en].filter(has)){
        for(const m of t.matchAll(MARK)){used.add(m[2]);if(!glossary[m[2]])fail(where,`難字「${m[1]}」沒有解釋（難字表裡沒有 ${m[2]}）`)}
        if(/\[\[|\]\]/.test(plain(t)))fail(where,'難字記號寫壞了，要寫成 [[字|id]]：'+t);
        if(plain(t).includes('*'))fail(where,'斜體記號寫壞了，前後都要有星號，寫成 *字*：'+t);
      }
    });
    const en=[...p.segments.map(s=>has(s.en)?plain(s.en):''),...(p.type==='end'&&p.quote?[p.quote]:[])].join(' ');
    // 廣播劇：每個引號都要寫是誰在講
    if(b.cast)for(const [t,who=[]] of [...p.segments.map(s=>[s.en,s.who]),...(p.type==='end'&&p.quote?[[p.quote,p.quoteWho]]:[])]){
      const n=(t||'').split('“').length-1;
      if(n!==who.length)fail(where,`有 ${n} 個引號，who 卻寫了 ${who.length} 個人：${t}`);
      for(const w of who)if(!b.cast[w])fail(where,'cast 裡沒有這個角色：'+w);
    }
    if(!p.audio)silent++;
    else if(!fs.existsSync(path.join(ROOT,p.audio)))fail(where,'找不到錄音 '+p.audio);
    else{
      const log=path.join(path.dirname(p.audio),'said.json');
      try{if(!said[log]){const old=JSON.parse(fs.readFileSync(path.join(ROOT,log),'utf8'));said[log]=old.said;
        if(JSON.stringify(old.cast)!==JSON.stringify(b.cast))fail(file,'換過配音的人，錄音還是舊的，要重跑 voice/make.py')}}catch{fail(where,'讀不到 '+log);return}
      if(said[log][p.audio]!==en)fail(where,'英文改過了，錄音還是舊的，要重跑 voice/make.py');
    }
    if(en.length>130)hint(where,`英文有 ${en.length} 個字母，超過 130，手機上字會變小`);
  });
  if(silent)hint(file,`有 ${silent} 頁沒有錄音，會改用手機自己的聲音`);
  for(const [id,g] of Object.entries(glossary)){
    for(const k of ['word','pos','zh','example'])if(!has(g[k]))fail(file,`難字 ${id} 少了 ${k}`);
    if(!used.has(id))hint(file,`難字 ${id} 有解釋，但內文沒有標`);
  }
  if(bad===before)console.log('ok  ',file,b.pages.length?`${b.pages.length} 頁，${Object.keys(glossary).length} 個難字`:'準備中');
}

const files=fs.readdirSync(DIR).filter(f=>f.endsWith('.json')&&f!=='shelf.json');
files.forEach(check);
for(const d of ['drafts','backup']){const dir=path.join(DIR,d);if(fs.existsSync(dir))fs.readdirSync(dir).filter(f=>f.endsWith('.json')).forEach(f=>check(d+'/'+f))}
const order=read('shelf.json')?.order;
if(!Array.isArray(order)||!order.length)fail('shelf.json','少了 order');
else{
  if(new Set(order).size!==order.length)fail('shelf.json','有書重複');
  for(const id of order)if(!files.includes(id+'.json'))fail('shelf.json',`找不到 books/${id}.json`);
  for(const f of files)if(!order.includes(path.basename(f,'.json')))hint(f,'沒有放上書架');
}
console.log(bad?`書的內容有 ${bad} 個地方要改`:`書的內容都沒問題${warn?`，${warn} 個提醒`:''}`);
process.exit(bad?1:0);

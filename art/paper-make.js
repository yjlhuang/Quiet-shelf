/* 《敞開的窗》的內頁：node art/paper-make.js 8 → img/open-window/8.webp；不寫頁碼就全部重畫 */
const {chromium}=require('playwright'),sharp=require('sharp'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});
for(const f of['paper.js','paper-people.js','paper-scenes.js'])await p.addScriptTag({path:path.join(__dirname,f)});
const out=path.join(__dirname,'../img/open-window');fs.mkdirSync(out,{recursive:true});
const want=process.argv.slice(2),pages=want.length?want:await p.evaluate(()=>Object.keys(SCENES));
for(const n of pages){const u=await p.evaluate(n=>{const c=PAPER.mk(1200,900);SCENES[n](c.getContext('2d'));return c.toDataURL('image/png')},n);await sharp(Buffer.from(u.split(',')[1],'base64')).webp({quality:78}).toFile(path.join(out,n+'.webp'))}
await b.close()})();

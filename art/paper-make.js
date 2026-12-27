/* 紙劇場版的內頁：node art/paper-make.js 8 → img/paper/8.webp */
const {chromium}=require('playwright'),sharp=require('sharp'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});
for(const f of['paper.js','paper-scenes.js'])await p.addScriptTag({path:path.join(__dirname,f)});
const out=path.join(__dirname,'../img/paper');fs.mkdirSync(out,{recursive:true});
for(const n of process.argv.slice(2)){const u=await p.evaluate(n=>{const c=PAPER.mk(1200,900);SCENES[n](c.getContext('2d'));return c.toDataURL('image/png')},n);await sharp(Buffer.from(u.split(',')[1],'base64')).webp({quality:84}).toFile(path.join(out,n+'.webp'))}
await b.close()})();

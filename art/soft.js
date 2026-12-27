/* 直式插圖的書，手機上圖的兩邊會墊同一張圖的模糊版。
   模糊要先做成小圖：用 CSS 即時模糊，翻頁時每一格都要重算，手機會卡。
   node art/soft.js clause-five  →  每張插圖旁邊多一張 N-soft.webp */
const sharp=require('sharp'),fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');
const book=JSON.parse(fs.readFileSync(path.join(ROOT,'books',process.argv[2]+'.json'),'utf8'));
Promise.all(book.pages.map(async p=>{const src=path.join(ROOT,p.image.src);
  await sharp(src).resize(120).blur(5).modulate({brightness:.8}).webp({quality:80}).toFile(src.replace(/\.webp$/,'-soft.webp'));
})).then(()=>console.log('做好',book.pages.length,'張模糊底圖'));

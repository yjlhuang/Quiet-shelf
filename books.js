/* 書架上的書。換書、改順序、改書名都在這裡：前兩本放上層，其他放下層。
   id 對得到 books/<id>.js 裡的 PAGES[id] 就能讀；對不到就顯示「準備中」。
   bg 是書邊顏色、ct 是封面標題顏色、halo 是標題外圍、font 是英文標題字型。
   封面圖放 img/<id>.webp（840×1200，上面三成留給標題），原稿在 art/。 */
const PAGES = {};
const SHELF = [
{ id:'open-window', zh:'敞開的窗', en:'The Open Window', by:'Saki', bg:'#4d3a72', ct:'#ffe2a6', halo:'#2c2145', font:'IM Fell English',
  hook:['Before you turn the page, trust no one.','翻開前，先別相信任何人。']},
{ id:'red-chief', zh:'紅酋長的贖金', en:'The Ransom of Red Chief', by:'O. Henry', bg:'#ffc81f', ct:'#1b1420', halo:'#fff', font:'Bangers',
  hook:['We kidnapped a boy. Now we want to give him back.','我們綁架了一個小孩。現在只想把他退回去。']},
{ id:'monkeys-paw', zh:'猴爪', en:"The Monkey's Paw", by:'W. W. Jacobs', bg:'#26231f', ct:'#f0dfb6', halo:'#1d1a17', font:'Metamorphous',
  hook:['Three wishes. The first one has already gone wrong.','三個願望。第一個就出事了。']},
{ id:'tell-tale-heart', zh:'告密的心', en:'The Tell-Tale Heart', by:'Edgar Allan Poe', bg:'#d6281f', ct:'#f4ead2', halo:'#141014', font:'IM Fell English',
  hook:['Shh. Under the floor. Can you hear it too?','噓。地板底下。你也聽見了嗎？']},
{ id:'tobermory', zh:'會說話的貓', en:'Tobermory', by:'Saki', bg:'#9fcfc7', ct:'#3a3440', halo:'#fffaf0', font:'Playpen Sans',
  hook:['The cat can talk. And he has seen everything.','貓會說話了。而且牠什麼都看過。']}
];

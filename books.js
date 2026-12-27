/* 把書載進來：先讀 books/shelf.json 的順序，再讀每本書的 books/<id>.json。
   某一本壞掉就跳過那本，其他書照樣上架。格式說明在 README。 */
const SHELF = [];
const Books = (async () => {
  const get = async file => {
    const r = await fetch('books/' + file + '.json');
    if (!r.ok) throw new Error(file + ' ' + r.status);
    return r.json();
  };
  const { order } = await get('shelf');
  for (const r of await Promise.allSettled(order.map(get)))
    if (r.status === 'fulfilled') SHELF.push(r.value); else console.error('這本書載入失敗', r.reason);
  if (!SHELF.length) throw new Error('沒有書');
  // 網址加 ?draft=書的id，書架上那本會換成 books/drafts/ 裡的試讀版，給老師先看
  const id = new URLSearchParams(location.search).get('draft'), n = SHELF.findIndex(b => b.id === id);
  // 試讀版已經換上去、檔案不在了，就照常看書架
  const draft = n >= 0 && await get('drafts/' + id).catch(() => null);
  if (draft) { SHELF[n] = draft; document.querySelector('#room header p').textContent = '這是試讀版，還沒換上去。'; }
})();

/* 書裡的文字都先過這裡，才放進畫面 */
const safe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* 難字寫成 [[畫面上的字|難字表的 id]]，畫虛線，點了由 reader.js 跳出小卡。要讓人多看一眼的字寫成 *it*，會變斜體 */
const words = s => safe(s).replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, '<span class="word" role="button" tabindex="0" data-w="$2">$1</span>').replace(/\*([^*]+)\*/g, '<em>$1</em>');

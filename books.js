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
})();

/* 書裡的文字都先過這裡，才放進畫面 */
const safe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/* 難字寫成 [[畫面上的字|難字表的 id]]。小卡做好之前，先只顯示字 */
const words = s => safe(s).replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1');

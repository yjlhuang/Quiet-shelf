/* 《合約第五條》AVG 版：play.html 會讀 play/clause-five.json，一次演一句。
   錄音在 audio/<id>-play/，由 voice/play.py 產生。
   入口在書的封面（書的 JSON 寫 "play"），這裡的選單可以回書架或換回小說版。 */
const $ = id => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const safe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const NAMES = { claire: 'Claire（你）', julian: 'Julian', grandma: 'Grandma Evelyn', cousin: 'Julian’s cousin' };
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

let play, glossary, options, queue = [], picked = {}, cool = 100, now = null, busy = false, timer = 0, run = 0, voice = store.get('play-voice', true);

/* 英文拆成一個一個字，才能一個字一個字跳出來；[[字|id]] 是難字 */
function split(en) {
  let n = 0;
  return en.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]|[^\s\[]+|\s+/g, (all, text, id) => {
    if (!all.trim()) return ' ';
    const mark = id ? ` word" role="button" tabindex="0" data-w="${safe(id)}` : '';
    return `<span class="w${mark}" style="animation-delay:${n++ * 55}ms">${safe(text || all)}</span>`;
  });
}

/* ---- 聲音：整場共用一個播放器，iPhone 按過「開始」之後才放得出來 ---- */
const player = new Audio();
let clip = null;
function speak(id) { clip = id; player.pause(); if (voice && id) { player.src = `audio/${play.id}-play/${id}.mp3`; player.play().catch(() => {}); } }
function voices(on) { voice = on; $('voice').textContent = on ? '聲音：開' : '聲音：關'; $('voice').setAttribute('aria-pressed', on); store.set('play-voice', on); $('again').hidden = !on; }
function menu(on) { $('panel').hidden = !on; $('menu').setAttribute('aria-expanded', on); }
$('menu').onclick = () => menu($('panel').hidden);
const leave = to => { location.href = to === 'novel' ? './?book=' + play.id : './'; };
$('panel').querySelectorAll('[data-to]').forEach(b => { b.onclick = () => leave(b.dataset.to); });
$('voice').onclick = () => { voices(!voice); if (voice) speak(clip); else player.pause(); };
$('again').onclick = () => speak(clip);
document.addEventListener('visibilitychange', () => { if (document.hidden) player.pause(); });

/* ---- 畫面 ---- */
const STAR = '<svg class="star" viewBox="-50 -50 100 100" aria-hidden="true"><defs><radialGradient id="glow"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle r="20" fill="url(#glow)"/><path d="M0-50Q1-9 5-5Q9-1 50 0Q9 1 5 5Q1 9 0 50Q-1 9-5 5Q-9 1-50 0Q-9-1-5-5Q-1-9 0-50Z" fill="#fff"/></svg>';
let shot = null;
function picture(src, alt = '') {
  if (shot?.dataset.src === src) return;
  const old = shot;
  shot = document.createElement('div');
  shot.className = 'shot'; shot.dataset.src = src;
  shot.innerHTML = `<img src="${safe(src)}" alt="${safe(alt)}" draggable="false">${STAR}`;
  $('move').append(shot);
  const mine = shot, img = mine.querySelector('img');
  img.decode().catch(() => {}).then(() => {
    mine.classList.add('on');
    $('soft').style.backgroundImage = `url("${src.replace(/\.webp$/, '-soft.webp')}")`;
    if (old) setTimeout(() => old.remove(), still ? 0 : 500);
  });
}
const camera = ([scale, x, y] = [1.03, 0, 0]) => { shot.style.transform = `translate(${x}%,${y}%) scale(${scale})`; };
function again(el, name) { el.classList.remove(name); void el.getBoundingClientRect(); el.classList.add(name); }
function effect(line) {
  if (line.fx === 'shake' || line.fx === 'hop') { $('move').className = ''; again($('move'), line.fx); }
  if (line.fx === 'glint') { const s = shot.querySelector('.star'); s.style.left = line.glint[0] + '%'; s.style.top = line.glint[1] + '%'; again(s, 'on'); }
}

/* ---- 高冷值：選完、朱利安回話時才扣 ---- */
function meter(to, hit) {
  cool = to;
  $('fill').style.transform = `scaleX(${to / 100})`;
  $('cool').textContent = to + '%';
  $('hit').classList.remove('on');
  if (hit) { $('hit').textContent = '−' + hit + '%'; again($('hit'), 'on'); }
}
function shatter() {
  const left = cool;
  meter(0, left);
  if (still) return;
  $('shards').innerHTML = Array.from({ length: Math.ceil(left / 13) }, (_, i) => `<i style="left:${i * 13}%;--x:${(i % 3 - 1) * 26}px;--r:${(i % 2 ? 1 : -1) * (120 + i * 25)}deg;animation-delay:${i * 35}ms"></i>`).join('');
  setTimeout(() => { $('shards').innerHTML = ''; }, 1500);
}

/* ---- 演一句 ---- */
function chinese(on) {
  $('peek').setAttribute('aria-pressed', on); $('peek').textContent = on ? '收起中文' : '看中文';
  $('zh').hidden = !on;
  $('options').querySelectorAll('.zh').forEach(z => { z.hidden = !on; });
}
function text(line) {
  $('options').hidden = true; $('say').hidden = false; $('next').hidden = false; $('again').hidden = !voice;
  $('name').className = line.who || ''; $('name').textContent = NAMES[line.who] || '';
  $('say').classList.toggle('done', still);
  $('en').innerHTML = split(line.en); $('zh').textContent = line.zh;
  clearTimeout(timer);
  timer = setTimeout(() => $('say').classList.add('done'), $('en').children.length * 55 + 200);
  chinese(false);
  speak(line.id);
}
async function freeze(me) {
  // 朱利安當機：畫面暗下來，點點一組一組跳
  $('dim').classList.add('on'); busy = true;
  $('name').className = 'julian'; $('name').textContent = NAMES.julian; $('zh').textContent = ''; chinese(false); $('next').hidden = $('peek').hidden = $('again').hidden = true;
  $('say').classList.add('done'); player.pause();
  for (const dots of ['…', '… …', '… … …']) { $('en').textContent = dots; await new Promise(r => setTimeout(r, 700)); if (me !== run) return; }
  $('dim').classList.remove('on'); $('peek').hidden = false; busy = false;
}
async function show(line) {
  const me = ++run;
  shut(); now = line; $('hit').classList.remove('on');
  // 記住演到哪，回書架再進來可以接著玩。選完的回話不記，回來就再選一次
  if (line.n !== undefined) store.set('play-at-' + play.id, { n: line.n, ids: Object.values(picked).map(o => o.id) });
  if (line.choice) return ask(line);
  if (line.scene) picture(line.scene.image, line.scene.alt); else if (line.image) picture(line.image);
  if (line.fx === 'freeze') { await freeze(me); if (me !== run) return; }
  camera(line.view); text(line); effect(line);
  if (line.drop) meter(cool - line.drop, line.drop);
  if (line.break) shatter();
}
function step() {
  if (busy || !now || now.choice) return;
  if (!$('say').classList.contains('done')) { $('say').classList.add('done'); return; }
  if (queue.length) show(queue.shift()); else finish();
}

/* ---- 選項 ---- */
function ask(line) {
  camera(); player.pause(); clip = null;
  $('name').textContent = ''; $('say').hidden = $('next').hidden = $('again').hidden = true;
  $('options').innerHTML = '<h2>你要回哪一句？</h2>' + line.options.map(o => `<div role="button" tabindex="0" data-id="${o.id}"><p class="en done">${split(o.en)}</p><p class="zh" hidden>${safe(o.zh)}</p></div>`).join('');
  $('options').hidden = false; chinese(false);
  // 連點的人不要一不小心就選下去
  busy = true; setTimeout(() => { busy = false; }, 450);
}
function choose(id) {
  if (busy || !now?.choice) return;
  const o = now.options.find(x => x.id === id);
  picked[now.choice] = o;
  store.set('play-' + play.id, [...new Set([...store.get('play-' + play.id, []), id])]);
  queue.unshift({ id: o.id, who: 'claire', en: o.en, zh: o.zh }, { who: 'julian', ...o.reply, id: o.id + '-reply', drop: o.drop });
  show(queue.shift());
}

/* ---- 難字小卡 ---- */
const card = $('card'); let word = null;
function shut() { card.hidden = true; word?.classList.remove('lit'); word = null; }
function open(w) {
  const g = glossary[w.dataset.w], same = w === word; shut(); if (!g || same) return;
  word = w; w.classList.add('lit');
  card.innerHTML = `<p><b>${safe(g.word)}</b> <i>${safe(g.pos)}</i></p><p>${safe(g.zh)}</p><p class="eg">${safe(g.example)}</p>`;
  card.hidden = false;
  const d = $('game').getBoundingClientRect(), r = w.getBoundingClientRect(), up = r.top - d.top - card.offsetHeight - 10;
  card.style.left = Math.max(10, Math.min(d.width - card.offsetWidth - 10, r.left - d.left + r.width / 2 - card.offsetWidth / 2)) + 'px';
  card.style.top = (up >= 4 ? up : r.bottom - d.top + 10) + 'px';
}

/* ---- 結局 ---- */
function finish() {
  run++; now = null; player.pause(); shut();
  store.set('play-at-' + play.id, null);
  const got = store.get('play-' + play.id, []), last = steps.filter(l => l.clause), asks = steps.filter(l => l.choice);
  $('end').innerHTML = `<div>
    <div class="deed"><h2>Agreement, Version 2</h2>
      <p><s>Clause Five: Party B shall not laugh at Party A.</s></p>
      ${last.map(l => `<p>${safe(l.en)}<span>${safe(l.zh)}</span></p>`).join('')}</div>
    <h3>收集到的吐槽 ${options.filter(o => got.includes(o.id)).length}/${options.length}</h3>
    ${asks.map(a => `<h4>${safe(a.place)}<button data-n="${a.n}">換句話回</button></h4><ul>${a.options.map(o => got.includes(o.id) ? `<li>${safe(plain(o.en))}<span>${safe(o.zh)}</span></li>` : '<li class="no">？？？ 還沒說過這句</li>').join('')}</ul>`).join('')}
    <div class="row"><button id="restart">從頭再玩</button><button data-to="novel">看小說版</button><button data-to="shelf">回書架</button></div></div>`;
  $('box').hidden = $('meter').hidden = true; $('end').hidden = false; $('end').scrollTop = 0;
  $('restart').onclick = () => begin();
  $('end').querySelectorAll('[data-n]').forEach(b => { b.onclick = () => begin(+b.dataset.n, Object.values(picked).map(o => o.id)); });
  $('end').querySelectorAll('[data-to]').forEach(b => { b.onclick = () => leave(b.dataset.to); });
}
const plain = s => s.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1');

/* ---- 開始：把每一幕攤成一句一句，編好號碼 ---- */
let steps = [];
function lay() {
  steps = play.scenes.flatMap(scene => scene.lines.map(l => ({ ...l, scene }))).map((l, n) => Object.assign(l, { n }));
  // 新條款要等選完才知道內容，演到那句才填
  steps.forEach(l => {
    if (!l.clause) return;
    for (const [k, f] of Object.entries({ id: o => o.id + '-clause', en: o => `${l.number.en}: ${o.clause.en}`, zh: o => `${l.number.zh}：${o.clause.zh}` }))
      Object.defineProperty(l, k, { get: () => f(picked[l.clause]) });
  });
}
/* 從第 n 句開始。ids 是之前選過的話：前面的扣分照算，後面的重選之前先留著 */
function begin(n = 0, ids = []) {
  picked = {}; busy = false; let left = 100;
  steps.filter(l => l.choice).forEach(l => {
    const o = l.options.find(x => ids.includes(x.id)); if (!o) return;
    picked[l.choice] = o; if (l.n < n) left -= o.drop;
  });
  if (steps.some(l => l.break && l.n < n)) left = 0;
  queue = steps.slice(n);
  $('start').hidden = $('end').hidden = true; $('box').hidden = $('meter').hidden = false; menu(false); $('peek').hidden = false; $('dim').classList.remove('on');
  // 一開場就停在選項時，圖也要換過去
  picture(queue[0].scene.image, queue[0].scene.alt); meter(left); show(queue.shift());
  // 後面的圖先載好，換場才不會空一下
  play.scenes.forEach(s => { new Image().src = s.image; });
}

/* ---- 點畫面、鍵盤 ---- */
$('game').addEventListener('click', e => {
  const t = e.target;
  if (t.closest('.word')) return open(t.closest('.word'));
  if (word) return shut();
  if (!$('panel').hidden && !t.closest('header')) return menu(false);
  const o = t.closest('#options [data-id]');
  if (o) return choose(o.dataset.id);
  if (t.closest('button:not(#next),#panel,#start,#end')) return;
  step();
});
$('peek').onclick = () => chinese($('peek').getAttribute('aria-pressed') !== 'true');
addEventListener('keydown', e => {
  if (e.key === 'Escape') { shut(); return menu(false); }
  const press = e.key === 'Enter' || e.key === ' ';
  if (press && e.target.matches('[role=button]')) { e.preventDefault(); e.target.click(); }
  else if ((press && e.target === document.body) || e.key === 'ArrowRight') { e.preventDefault(); step(); }
});
addEventListener('resize', shut);

(async () => {
  const get = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); };
  $('go').disabled = true;
  try {
    play = await get('play/clause-five.json');
    glossary = { ...(await get(play.book)).glossary, ...play.glossary };
    options = play.scenes.flatMap(s => s.lines).flatMap(l => l.options || []);
    lay(); picture(play.start, '合約第五條封面'); voices(voice);
    $('go').disabled = false; $('go').onclick = () => begin();
    const at = store.get('play-at-' + play.id, null);
    if (at?.n > 0 && steps[at.n]) { $('resume').hidden = false; $('go').textContent = '從頭開始'; $('resume').onclick = () => begin(at.n, at.ids); }
  } catch (e) { console.error(e); document.querySelector('.lead').textContent = '沒有載入成功，請重新整理一次。'; }
})();

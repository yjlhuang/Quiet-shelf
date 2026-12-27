---
name: "paper-theatre"
description: "用程式畫紙雕、剪紙、紙劇場風格的插圖或動畫場景（毛邊、紙纖維、一層層影子、背後透光）。使用者說紙雕、剪紙、紙劇場、paper cut、paper theatre，或要繪本插圖、書封、短片場景做成紙的質感時使用。"
---

# 紙劇場插圖

用 canvas 把每個東西畫成一張剪下來的紙，一層一層疊起來，再存成 webp。不靠 AI 生圖，所以同一個角色每一頁都長一樣，要改哪裡就改哪裡。

## 畫風規則

**場景、道具、衣服：做足紙的質感**

- 邊緣有一點不整齊，不要像電腦切的。
- 紙面有細細的顆粒和纖維，淡淡的就好。太重會像雜訊。
- 每片紙的上緣亮一點、下緣暗一點，而且有自己的影子。
- 一個畫面至少 5 層：天空、遠景、中景、主角、前景。越前面的層，影子越大越深。
- 光從後面來。太陽、月亮、窗戶後面先放一團光暈，前面的剪影再加一圈暖色的邊。
- 衣服、信封、蝴蝶結、動物用「摺紙」：同一個顏色分成兩三個深淺的面。窗簾、壁紙用深淺交錯的長條。
- 最後四個角壓暗一點。

**臉和頭髮：越簡單越好**

- 頭髮是一整塊乾淨的剪影，最多加一兩條細細的亮線。不要切成細條，瀏海不要壓亂眉毛。
- 臉是一張平的紙。眼睛、眉毛、鼻子、嘴巴用簡單的線條和色塊，不分層、不打影子。
- 不畫厚嘴唇，不畫立體的臉部陰影，不畫濃眼影。這些在大特寫會變得很詭異。
- 遠遠的小人可以整個用摺紙的面拼，臉留黑，只點兩個眼睛。

**手和手臂**

- 手一定要接袖子，袖子一定要接到身體或伸出畫面外。先畫手，再畫袖口和袖子。
- 袖子的起點藏在畫面外面。看得到方方的切口，就是起點放太裡面。

## 流程

1. 先問清楚：畫面比例、會在哪裡看、有哪些角色。
2. **先畫兩張樣張：一張大場景、一張臉部特寫。** 兩張都放給使用者看，點頭才畫剩下的。場景好看不代表臉也 OK。
3. 有舊版就把新舊放在同一頁切換著比，不要直接蓋掉舊圖。
4. 整套畫完，每一張都放大看。檢查：
   - 重要的東西有沒有被窗框、前景或裁切擋住
   - 手臂有沒有斷、有沒有露出切口
   - 主角跟背景的深淺分不分得開
   - 圖說（alt）跟畫面對不對得上
5. 用真正會看到的大小再看一次。手機常把 4:3 裁成接近正方形，重點放在中間七成。
6. 用在網頁或書裡就存 webp：1200×900、品質 78，一張大約 140 KB。

## 程式

需要 Node、`playwright`（含 Chromium）和 `sharp`。三個檔案放在同一個資料夾，跑 `node make.js` 全部畫，或 `node make.js demo` 只畫一張。

### paper.js：紙的做法

```js
window.PAPER = (() => {
const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
// 固定的亂數：同一個 seed 每次畫出來都一樣
const rng = seed => { let a = (Math.floor(seed) * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = n => rng(n * 7919 + 13)(), lerp = (a, b, k) => a + (b - a) * k;
const noise = (x, s) => { const i = Math.floor(x), f = x - i; return lerp(hash(i * 131 + s * 977), hash((i + 1) * 131 + s * 977), f * f * (3 - 2 * f)); };

// ---- 形狀：全部回傳 [[x,y],...] ----
const path = (d, step = 2) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); const L = e.getTotalLength(), n = Math.max(8, Math.ceil(L / step)); return Array.from({ length: n }, (_, i) => { const p = e.getPointAtLength(L * i / n); return [p.x, p.y]; }); };
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const ellipse = (cx, cy, rx, ry = rx, n = 48) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const blob = (cx, cy, rx, ry, seed, lump = .14) => { const r = rng(seed), p = [r() * 6.28, r() * 6.28]; return Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2, k = 1 + lump * (Math.sin(a * 3 + p[0]) * .5 + Math.sin(a * 5 + p[1]) * .4); return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; }); };
const cloud = (cx, cy, w, h, seed) => { const r = rng(seed), n = 5 + Math.floor(r() * 3), P = []; for (let i = 0; i < n; i++) { const k = i / (n - 1), q = h * (.42 + .58 * Math.sin(Math.PI * (.15 + .7 * k))) * (.85 + r() * .3); P.push(ellipse(cx - w / 2 + w * k, cy - q * .45, q * 1.25, q * .8)); } return P.concat([ellipse(cx, cy + h * .1, w * .62, h * .34)]); };
const ridge = (x0, x1, y, amp, seed, bottom) => { const p = []; for (let x = x0; x <= x1 + 16; x += 16) p.push([x, y + (noise(x / 200, seed) - .5) * 2 * amp + (noise(x / 65, seed + 3) - .5) * amp * .35]); return p.concat([[x1 + 16, bottom], [x0, bottom]]); };
const curve = (a, b, c, n = 24) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), v = 1 - u; return [v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]]; });
// 長條：窗簾、樹幹、袖子、手杖。w0 到 w1 是頭尾寬度
const ribbon = (pts, w0, w1) => { const L = [], R = [], n = pts.length; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (n - 1)) / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); }); return L.concat(R.reverse()); };
const blade = (x, y, h, w, bend) => { const L = [], R = []; for (let k = 0; k <= 10; k++) { const f = k / 10, u = x + bend * f * f * h * .45, q = w * (1 - f) * .5; L.push([u - q, y - h * f]); R.push([u + q, y - h * f]); } return L.concat(R.reverse()); };

// ---- 紙 ----
const orient = p => { let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; }); return s < 0 ? p.slice().reverse() : p; };
const roughen = (poly, amp, seed, step = 7) => { const out = [], r = rng(seed); let dist = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1, m = Math.max(1, Math.ceil(len / step)); for (let j = 0; j < m; j++) { const k = j / m, d = dist + len * k, o = amp * ((noise(d / 38, seed) - .5) * 1.6 + (noise(d / 9, seed + 7) - .5) * .6) + (r() - .5) * amp * .25; out.push([p[0] + dx * k - dy / len * o, p[1] + dy * k + dx / len * o]); } dist += len; }); return out; };
const trace = (c, P) => { c.beginPath(); for (const p of P) { p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); } };
// 紙紋：顆粒、淡淡的色塊、纖維。四邊接得起來，鋪滿看不到格線
const GRAIN = (() => { const n = 512, c = mk(n, n), x = c.getContext('2d'), id = x.createImageData(n, n), r = rng(9);
  for (let i = 0; i < n * n; i++) { const v = r(), l = v > .5 ? 255 : 0; id.data.set([l, l, l, Math.pow(Math.abs(v - .5) * 2, 2) * 30], i * 4); } x.putImageData(id, 0, 0);
  const wrap = f => { for (const u of [-n, 0, n]) for (const v of [-n, 0, n]) { x.save(); x.translate(u, v); f(); x.restore(); } };
  for (let i = 0; i < 70; i++) { const gx = r() * n, gy = r() * n, q = 20 + r() * 60, g = x.createRadialGradient(gx, gy, 0, gx, gy, q); g.addColorStop(0, r() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; wrap(() => x.fillRect(gx - q, gy - q, q * 2, q * 2)); }
  for (let i = 0; i < 260; i++) { x.strokeStyle = r() < .55 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)'; x.lineWidth = .4 + r() * .8; let px = r() * n, py = r() * n, an = r() * 6.28; const line = new Path2D(); line.moveTo(px, py); for (let k = 0; k < 7; k++) { an += (r() - .5) * .9; px += Math.cos(an) * 5; py += Math.sin(an) * 5; line.lineTo(px, py); } wrap(() => x.stroke(line)); }
  return c; })();
// 只留邊緣一圈光
const rim = (A, dx, dy, color, alpha) => { const a = A.getContext('2d'), B = mk(A.width, A.height), q = B.getContext('2d'); q.drawImage(A, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, B.width, B.height); q.globalCompositeOperation = 'destination-out'; q.drawImage(A, dx, dy); a.save(); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop'; a.globalAlpha = alpha; a.drawImage(B, 0, 0); a.restore(); };
const drop = (c, A, x, y, o) => { c.save(); c.shadowColor = `rgba(8,4,22,${o.salpha ?? .45})`; c.shadowBlur = o.blur ?? 5; c.shadowOffsetX = o.sdx ?? 2; c.shadowOffsetY = o.sdy ?? 3; c.drawImage(A, x, y); c.restore(); };
/* 一張紙：毛邊 → 填色 → 漸層 → 紙紋 → 亮邊暗邊 → 影子
   polys 是一或多個形狀（會合成一片），選項：
   seed 亂數  rough 毛邊大小  shade 上亮下暗  tex 紙紋濃度  rim 邊緣光
   blur/sdx/sdy/salpha 影子的模糊、位移、深度  cut 要挖掉的形狀 */
const piece = (c, polys, color, o = {}) => { const amp = o.rough ?? 1.3, seed = o.seed ?? 1, P = polys.map((p, i) => orient(amp ? roughen(p, amp, seed * 37 + i * 101) : p));
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of P.flat()) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } x0 = Math.floor(x0) - 8; y0 = Math.floor(y0) - 8;
  const A = mk(x1 - x0 + 8, y1 - y0 + 8), a = A.getContext('2d'), w = A.width, h = A.height; a.translate(-x0, -y0); trace(a, P); a.fillStyle = color; a.fill();
  if (o.cut) { a.globalCompositeOperation = 'destination-out'; trace(a, o.cut.map((p, i) => orient(roughen(p, amp, seed * 41 + i)))); a.fill(); }
  a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-atop';
  const s = o.shade ?? .18, g = a.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(255,255,255,${s * .35})`); g.addColorStop(1, `rgba(0,0,0,${s})`); a.fillStyle = g; a.fillRect(0, 0, w, h);
  const r = rng(seed * 3 + 1); a.translate(-Math.floor(r() * 512), -Math.floor(r() * 512)); a.globalAlpha = o.tex ?? .9; a.fillStyle = a.createPattern(GRAIN, 'repeat'); a.fillRect(0, 0, w + 512, h + 512); a.globalAlpha = 1;
  const k = o.rim ?? 1; if (k) { rim(A, 1.2 * k, 2 * k, '#fff', .34); rim(A, -k, -1.8 * k, '#000', .3); }
  drop(c, A, x0, y0, o); };
// 一整層一起投影，層跟層之間才有距離。back 是背光的顏色，給剪影一圈暖邊
const layer = (c, build, o = {}) => { const A = mk(c.canvas.width, c.canvas.height); build(A.getContext('2d')); if (o.back) for (const d of [2.5, -2.5]) rim(A, d, 1.5, o.back, o.backAlpha ?? .55); drop(c, A, 0, 0, { blur: 26, sdx: 4, sdy: 14, salpha: .55, ...o }); };
// 光暈。color 寫成 '255,196,120'
const glow = (c, x, y, r, color, alpha) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${color},${alpha})`); g.addColorStop(.4, `rgba(${color},${alpha * .35})`); g.addColorStop(1, `rgba(${color},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
const sky = (c, colors) => { const { width: w, height: h } = c.canvas, g = c.createLinearGradient(0, 0, 0, h * .75); colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalAlpha = .7; c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(0, 0, w, h); c.globalAlpha = 1; };
const vignette = (c, a = .5) => { const { width: w, height: h } = c.canvas, v = c.createRadialGradient(w / 2, h / 2, h * .47, w / 2, h / 2, h * .96); v.addColorStop(0, 'rgba(14,6,30,0)'); v.addColorStop(1, `rgba(14,6,30,${a})`); c.fillStyle = v; c.fillRect(0, 0, w, h); };
// 臉上的線條：不加紙紋、不加影子。d 是 SVG 路徑
const ink = (c, x, y, s, d, width, color, fill) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; const P = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(P); } if (width) { c.lineWidth = width; c.strokeStyle = color; c.stroke(P); } c.restore(); };
return { mk, rng, hash, path, rect, ellipse, blob, cloud, ridge, curve, ribbon, blade, piece, layer, glow, sky, vignette, ink };
})();
```

### scenes.js：畫面

一個名字一張圖。下面這張示範窗外的層次、窗框、摺領子的衣服、整塊頭髮和簡單的臉。照它改。

```js
{ const { hash, path, rect, ellipse, cloud, ridge, curve, ribbon, blob, piece, layer, glow, sky, vignette, ink } = PAPER, W = 1200, H = 900;
// 人物座標：(0,0) 在兩眼中間，臉寬約 94、高約 130，s 是放大倍數
const person = (c, x, y, s, { look = -.7, hair = '#30264f', hairBack = '#241c3d', coat = '#a32f46', coatDark = '#86253a', skin = '#f6cfae' } = {}) => {
  let n = 700; const put = (P, color, o = {}) => piece(c, [(typeof P === 'string' ? path(P) : P).map(([a, b]) => [x + a * s, y + b * s])], color, { seed: n++, rough: .9, blur: 8, sdx: 3, sdy: 5, salpha: .42, shade: .12, ...o });
  const line = (d, w, color) => ink(c, x, y, s, d, w, color), fill = (d, color) => ink(c, x, y, s, d, 0, 0, color), dot = (cx, cy, rx, ry, color) => fill(`M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`, color);
  put('M-55 150 Q-69 60 -63 2 Q-69 -92 -5 -100 Q65 -102 63 -14 Q65 70 79 150Z', hairBack, { blur: 16, sdy: 10 }); // 後髮：一整塊
  put('M-14 38 H14 V92 H-14Z', '#e9b793', { salpha: 0, rim: 0, shade: .3 }); // 脖子
  put('M-96 176 Q-94 104 -46 88 L-14 82 Q0 100 14 82 L46 88 Q94 104 96 176Z', coat, { blur: 14, sdy: -2 }); // 衣服：亮面加兩片暗面
  for (const f of [-1, 1]) put([[f * 46, 88], [f * 66, 98.5], [f * 82, 118], [f * 91, 145], [f * 95, 176], [f * 58, 176], [f * 54, 122]], coatDark, { blur: 5 });
  for (const f of [-1, 1]) { put([[0, 96], [f * 12, 79], [f * 24, 78], [f * 40, 88], [f * 27, 113]], '#fbf1dc'); put([[0, 96], [f * 12, 79], [f * 21, 95], [f * 27, 113]], '#e8d9bd', { salpha: .2, blur: 3 }); } // 摺領子
  put('M-47 -14 Q-49 38 -27 54 Q-12 67 2 66 Q18 66 30 54 Q49 36 47 -14 Q45 -64 0 -64 Q-45 -64 -47 -14Z', skin, { tex: .45, blur: 12, sdy: 7, shade: 0, rim: .6 }); // 臉：一張平的紙
  c.save(); c.globalAlpha = .5; dot(-33, 25, 11, 7, '#ec8d82'); dot(34, 25, 11, 7, '#ec8d82'); c.restore();
  for (const e of [-26, 24]) { fill(`M${e - 14} 2 Q${e} -11.5 ${e + 14} 2 Q${e} 11 ${e - 14} 2Z`, '#fffdf4'); dot(e + look * 5, .5, 5.4, 5.4, '#a5602a'); dot(e + look * 5, .5, 2.9, 2.9, '#1b1430'); dot(e + look * 5 + 2, -1.6, 1.5, 1.5, '#fff'); line(`M${e - 16} 2 Q${e} -13 ${e + 16} 2`, 4, '#1b1430'); }
  line('M-40 -19 Q-27 -25 -12 -17 M12 -25 Q26 -37 41 -26', 3.6, '#352849'); // 眉毛
  line('M1 10 Q-3 21 3 23', 2.2, '#d08f6c'); line('M-15 40 Q5 49 26 34 Q30 32 31 28', 3.6, '#b23f53'); // 鼻子、嘴巴
  put('M-55 2 Q-59 -74 -1 -78 Q59 -76 55 2 Q49 -28 33 -40 Q29 -26 19 -22 Q21 -34 17 -44 Q-5 -24 -35 -24 Q-47 -16 -55 2Z', hair, { blur: 9 }); // 瀏海：一整塊
  line('M-35 -52 Q-19 -66 3 -66', 2, '#5a4a80'); };
const hills = (c, y, amp, seed, color, tree, n) => layer(c, q => { for (let i = 0; i < n; i++) { const x = hash(i * 7 + seed) * W, h = 50 + hash(i + seed) * 50; piece(q, [i % 2 ? ellipse(x, y - h * .4, h * .18, h * .8) : blob(x, y - h * .3, h * .45, h * .5, seed + i)], tree, { seed: seed + i, salpha: .35 }); } piece(q, [ridge(-30, W + 30, y, amp, seed, H + 60)], color, { seed, rough: 2, blur: 8, salpha: .32 }); }, { blur: 17, sdy: -4, salpha: .32 });
const arch = (x, y, w, h, r) => { const p = [[x, y + h], [x, y + r]]; for (let i = 0; i <= 24; i++) { const a = Math.PI + Math.PI * i / 24; p.push([x + w / 2 + Math.cos(a) * w / 2, y + r + Math.sin(a) * r]); } return p.concat([[x + w, y + h]]); };

window.SCENES = {
demo: c => {
  // 1 天空、光暈、太陽、雲
  sky(c, ['#43357a', '#7b4a86', '#d06a7c', '#f4a463', '#ffd689']); glow(c, 330, 420, 360, '255,196,120', .45);
  piece(c, [ellipse(330, 420, 84)], '#ffe9ae', { seed: 3, rough: .8, blur: 26, sdx: 0, salpha: .2, shade: .08 });
  [[230, 210, 230, 34, 1, '#64458a'], [450, 290, 200, 30, 5, '#8f4f88']].forEach(([x, y, w, h, s, k]) => piece(c, cloud(x, y, w, h, s), k, { seed: s, blur: 13, sdy: 8, salpha: .32 }));
  // 2 山，越近越深，中間再補一點光
  hills(c, 540, 24, 11, '#a24f78', '#93466f', 16); glow(c, 330, 580, 340, '255,170,120', .22); hills(c, 600, 18, 23, '#743c70', '#663465', 12); hills(c, 660, 12, 37, '#4f2e63', '', 0);
  // 3 牆：挖一個窗洞；壁紙是直條
  layer(c, q => { piece(q, [rect(-30, -30, 1260, 960)], '#4b588c', { seed: 60, cut: [arch(96, 120, 440, 650, 200)], shade: .25 }); for (let x = 640; x < W; x += 76) piece(q, [rect(x, -20, 34, 800)], '#55639a', { seed: x, blur: 2, salpha: .2, rim: .4 }); }, { blur: 34, sdy: 16, salpha: .7 });
  layer(c, q => { piece(q, [arch(80, 104, 472, 680, 214)], '#f0dcb2', { seed: 62, cut: [arch(104, 128, 424, 650, 194)] }); piece(q, [rect(309, 122, 14, 650)], '#e8d2a4', { seed: 63 }); for (const y of [340, 550]) piece(q, [rect(96, y, 440, 12)], '#e8d2a4', { seed: y }); }, { blur: 14, sdy: 8, salpha: .5 });
  // 4 窗簾：深淺交錯的長條
  for (const [x0, f] of [[-10, 1], [648, -1]]) layer(c, q => ['#8c2a40', '#a5334a', '#7b2439', '#b63e52'].forEach((k, i) => { const a = x0 + f * i * 34; piece(q, [ribbon(curve([a, 40], [a + f * 30, 460], [a - f * 8, 800], 40), 50, 42)], k, { seed: 70 + i + x0, blur: 10, sdx: f * 4, salpha: .5, shade: .25 }); }), { blur: 24, sdx: f * 8, sdy: 12, salpha: .6 });
  layer(c, q => { piece(q, [rect(-30, 34, 740, 22)], '#d8a24c', { seed: 80, shade: .35 }); piece(q, [ellipse(716, 45, 20)], '#efc678', { seed: 81 }); }, { blur: 14, sdy: 10 });
  layer(c, q => piece(q, [rect(-30, 765, 1260, 170)], '#6d4531', { seed: 82, shade: .25 }), { blur: 16, sdy: -4 });
  // 5 主角，背後給一圈暖光
  layer(c, q => person(q, 800, 440, 3), { blur: 34, sdx: 12, sdy: 18, salpha: .6, back: '#ffbd8a', backAlpha: .35 });
  vignette(c, .45); }
};
}
```

### make.js：存成 webp

```js
const { chromium } = require('playwright'), sharp = require('sharp'), fs = require('fs'), path = require('path');
const W = 1200, H = 900, OUT = path.join(__dirname, 'out');
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage();
  page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  for (const f of ['paper.js', 'scenes.js']) await page.addScriptTag({ path: path.join(__dirname, f) });
  const want = process.argv.slice(2), names = want.length ? want : await page.evaluate(() => Object.keys(SCENES));
  fs.mkdirSync(OUT, { recursive: true });
  for (const n of names) {
    const url = await page.evaluate(([n, w, h]) => { const c = PAPER.mk(w, h); SCENES[n](c.getContext('2d')); return c.toDataURL(); }, [n, W, H]);
    await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 78 }).toFile(path.join(OUT, n + '.webp'));
  }
  await browser.close();
})();
```

## 常見的坑

- **看起來像雜訊**：把 `tex` 調低。臉用 .45，場景用 .9。
- **看起來很平**：多半是影子不夠。每片有小影子還不夠，整層要再用 `layer` 投一次大的。
- **剪影黏在背景裡**：後面加 `glow`，剪影的 `layer` 加 `back`。
- **每次重畫長得不一樣**：每片都要給固定的 `seed`，不要用 `Math.random`。
- **表情**：同一張臉只換眉毛、眼睛、嘴巴那幾條線，頭髮和臉型不動，角色才會像同一個人。
- **做成動畫**：每一層先畫好存成 canvas，播放時只移動、旋轉整層。前景動得多、遠景動得少，就有景深。不要每一格重畫紙紋。
# Quiet Shelf

A Library, Not Another Assignment.

會抽書的班級書架：一進來就看到五本小書，摸一本，它會自己跑出來翻開。

## 規則

- **手機一頁一面，絕不上下捲動。** 字太多就多分幾頁，不要縮字。改完跑 `npm run check`。
- 每本書可以有自己的畫風。
- 首頁不放分類、等級、徽章。

## 檔案

| 想改什麼 | 去哪裡 |
| --- | --- |
| 書架上有哪些書、順序、書名、吊胃口的句子 | `books.js` |
| 一本書的內文 | `books/<書的 id>.js` |
| 封面和內頁插圖的原稿 | `art/`，畫好的圖在 `img/` |
| 書架的樣子和動作 | `shelf.css`、`shelf.js` |
| 閱讀、翻頁、朗讀 | `reader.css`、`reader.js` |

## 加一本能讀的書

1. 照 `books/open-window.js` 的格式寫一個新檔案，一頁放一段。
2. 在 `index.html` 最下面加一行 `<script src="books/新的id.js"></script>`。
3. 書架上的「準備中」會自動變成「先讀我」。

## 在電腦上看

網站不用建置，直接用任何靜態伺服器打開，例如 `npx serve`。放到 Vercel 也不用設定。

重畫插圖或檢查版面才需要 `npm install`，再加 `npx playwright install chromium`。

## 出處

- 《敞開的窗》改寫自 Saki〈The Open Window〉（1914）。
- 水彩封面用 [p5.brush](https://github.com/acamposuribe/p5.brush)（MIT）上色。

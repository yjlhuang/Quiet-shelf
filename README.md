# Quiet Shelf

a quiet shelf 小書架。

會抽書的班級書架：一進來就看到六本小書，摸一本，它會自己跑出來翻開。

做到哪、接下來做什麼：看 [PLAN.md](PLAN.md)。合作方式、畫風和聲音的規則：看 [CLAUDE.md](CLAUDE.md)。

## 規則

- **手機一頁一面。** 分頁固定寫在書的 JSON 裡，不自動重新分頁。標準字級，每一頁都不用上下捲動。
- 讀者按 Aa 把字放大，或中英對照太長時，放不下的那一頁才可以輕微上下滑。
- 每本書可以有自己的畫風。
- 首頁不放分類、等級、徽章。

改完跑 `npm run check`。

## 檔案

| 想改什麼 | 去哪裡 |
| --- | --- |
| 書架上有哪些書、順序 | `books/shelf.json`，前三本在上層，其他在下層 |
| 一本書的書名、句子、難字 | `books/<書的 id>.json` |
| 還沒定案的文字 | `books/drafts/`，網址加 `?draft=書的id` 就能試讀，書架上不會換 |
| 舊版本的文字 | `books/backup/`，不會出現在書架上 |
| 封面和內頁插圖的原稿 | `art/`，畫好的圖在 `img/` |
| 書架下面的女孩和貓 | `img/nook.webp`。人物靠右下，左邊留空，換圖就換人物 |
| 英文錄音 | `audio/<書的 id>/`，用 `voice/make.py` 產生。`voices.html` 可以試聽四種聲音 |
| 《敞開的窗》的內頁插圖 | `art/paper.js` 是紙的做法，`art/paper-people.js` 是人和狗，`art/paper-scenes.js` 是每一頁。`npm run pages` 全部重畫，`npm run pages -- 8` 只畫第 8 頁 |
| 《紅酋長的贖金》的內頁插圖 | `art/red-chief-scenes.js`，前半是人物和手，後半是每一頁。`npm run art -- red-pages` 全部重畫，`npm run art -- red-pages 8` 只畫第 8 頁。大字會被裁到時會印出來 |
| 《猴爪》的內頁插圖 | `art/wood.js` 是木刻的做法（刻痕、手指、猴爪），`art/monkeys-paw-scenes.js` 是人物和每一頁。`node art/make.js paw-pages` 全部重畫，加頁碼只畫那幾頁 |
| 《告密的心》的內頁插圖 | `art/ink.js` 是鋼筆交叉線的做法（自動照明暗補線），`art/tell-tale-scenes.js` 是人物和每一頁。`node art/make.js tell-pages` 全部重畫，加頁碼只畫那幾頁 |
| 換新以前的插圖 | `img/open-window-v1/`，`compare.html?p=2` 可以新舊比一比 |
| 《合約第五條》AVG 版 | 網址 `/play.html`，從書的封面或 Aa 進去。台詞、選項、新條款在 `play/clause-five.json`，畫面和動作在 `play.css`、`play.js`，錄音用 `python voice/play.py clause-five`（只重錄有改的句子），檢查用 `node check/play.js` |
| 書架的樣子和動作 | `shelf.css`、`shelf.js` |
| 閱讀、翻頁、朗讀 | `reader.css`、`reader.js` |

## 一本書長怎樣

```json
{
  "schemaVersion": 1,
  "id": "open-window",
  "storyId": "open-window",
  "title": { "zh": "敞開的窗", "en": "The Open Window" },
  "author": "Saki",
  "level": null,
  "tags": ["搞笑", "鬼故事"],
  "hook": { "zh": "翻開前，先別相信任何人。", "en": "Before you turn the page, trust no one." },
  "cover": "img/open-window.webp",
  "style": { "edge": "書邊顏色", "title": "封面標題顏色", "halo": "標題外圍顏色", "font": "英文標題字型" },
  "pages": [
    {
      "heading": { "zh": "逃", "en": "Run" },
      "image": { "src": "img/open-window/9.webp", "alt": "圖裡畫了什麼" },
      "segments": [
        { "zh": "他什麼道別也沒說。", "en": "He says no [[goodbyes|goodbye]] at all." }
      ]
    }
  ],
  "glossary": {
    "goodbye": { "word": "goodbye", "pos": "n.", "zh": "道別", "example": "She left without a goodbye." }
  }
}
```

- `id` 跟檔名一樣。`storyId` 是故事的編號：同一個故事的簡單版、原文版用同一個，以後才串得起來。
- `level` 是難度 1 到 5，還沒定就寫 `null`。難度和 `tags` 目前都不會顯示在畫面上。
- `pages` 一格就是一頁。第一頁寫 `"type": "cover"`，最後一頁寫 `"type": "end"`，並用 `credit` 寫出處，`quote` 放原著的一句話，`quoteZh` 放那句的中文。
- `knock` 是會敲門的頁，放三張圖：背景、門、大字（`art/make.js` 會一起畫）。翻到那一頁會震三下就停，錄音前面也會自動加三下敲門聲。拿掉這一行就變回靜態。
- `pulse` 是有心跳的頁：`image` 是四邊的暗角圖，`bpm` 是一分鐘幾下（最多 120，再快會太閃），`beats` 跳幾下就停。錄音會自動墊上對齊的低低心跳聲，跳兩下才開始念。改了 `bpm` 或 `beats` 要重錄那一頁。拿掉就變回靜態。
- `pace` 是那一頁念得比平常快幾倍，不寫就是 1。
- 想讓學生多看一眼的字，前後加星號寫成 `*it*`，畫面上會變斜體，朗讀不受影響。
- `segments` 一句中文配一句英文。一頁的英文盡量不超過 130 個字母。
- `audio` 是那一頁的英文錄音，由 `voice/make.py` 自己填。沒有的話，會用手機自己的聲音念。
- `heading` 可以不寫。
- 插圖是直式的書，寫 `"portrait": true`，整張圖都會顯示，不裁切。手機上兩邊空的地方墊模糊小圖，先跑 `node art/soft.js 書的id` 做好（圖換了要重跑）。封面圖上已經畫了書名，就在 `style` 寫 `"titled": true`，書架不會再疊一次字。
- 這本書有 AVG 版，就寫 `"play": "play.html"`，封面會多出「小說版／AVG 版」兩個選擇。沒寫的書照舊。網址加 `?book=書的id` 會直接翻開那本。
- 想做成廣播劇，加 `cast` 寫每個角色用哪個聲音（`pitch` 大於 1 聲音變高），再到有引號的句子寫 `who`，照順序列出每個引號是誰在講。引號外面都由 `narrator` 念。範例看 `books/clause-five.json`。
- 最後一頁也可以有 `segments`，結尾金句會跟著一起念，是誰念寫在 `quoteWho`。
- 難字寫成 `[[畫面上的字|難字表的 id]]`，解釋放在 `glossary`。`word`、`pos`、`zh`、`example` 四格都要填。讀者點字就會跳小卡。
- 封面圖是 840×1200，上面三成留給標題。

## 加一本書

1. 照上面的格式寫 `books/新的id.json`。還沒寫內文就讓 `pages` 是 `[]`，書架上會顯示「準備中」。
2. 把 id 加進 `books/shelf.json`。
3. 英文定稿後跑 `python voice/make.py 新的id` 錄音。之後英文有改就再跑一次。
4. 跑 `npm run check`。它會抓漏翻譯、少圖、標了難字卻沒解釋、英文改了沒重錄，也會用 10 種螢幕大小、三種字級檢查每一頁有沒有被切到。

不用改程式。`npm run check` 不會判斷翻譯好不好，也不會自己找出哪些是難字，這兩件事要人看。

## 在自己電腦上接手（Windows）

第一次照順序做。開 PowerShell，一行一行貼：

1. 裝 Git 和 Node，裝完**關掉 PowerShell 再重開**：

   ```powershell
   winget install Git.Git
   winget install OpenJS.NodeJS.LTS
   ```

2. 裝 Claude Code，裝完一樣重開：

   ```powershell
   irm https://claude.ai/install.ps1 | iex
   ```

3. 把整個專案抓下來，進到資料夾：

   ```powershell
   git clone https://github.com/yjlhuang/Quiet-shelf.git
   cd Quiet-shelf
   ```

4. 輸入 `claude`，照畫面登入。它會自己讀 `CLAUDE.md`，直接跟它說：「看一下 PLAN.md，告訴我做到哪了」。

以後每次開工前，先在這個資料夾打 `git pull`，拿到最新的版本。

只是要改文字，做到這裡就夠了。要重畫插圖、跑檢查或錄音，跟 Claude 說「幫我裝好畫圖和錄音要用的東西」，它會照下面兩節做。

## 在電腦上看

網站不用建置，直接用任何靜態伺服器打開，例如 `npx serve`。直接點兩下 `index.html` 會讀不到書，要用伺服器。

放到 Vercel 也不用設定。`vercel.json` 和 `index.html` 都寫了 noindex，搜尋引擎不會收錄。

重畫插圖或檢查版面才需要 `npm install`，再加 `npx playwright install chromium`。

PowerShell 有時會吃掉 `npm run art -- red-pages 8` 的 `--`，變成全部重畫。改打 `node art/make.js red-pages 8` 就好，`pages` 則是 `node art/paper-make.js 8`。

## 錄音要用的東西

Python 3.10 到 3.14、ffmpeg，還有兩個套件：

```powershell
winget install Python.Python.3.13
winget install Gyan.FFmpeg
```

重開 PowerShell 後：

```powershell
pip install kokoro-onnx numpy
python voice/make.py red-chief
```

第一次會下載約 330 MB 的語音模型到 `voice/model/`。它不在 repo 裡，不用備份。

## 出處

- 《合約第五條》是原創故事，文字和插圖由老師和 Neon 提供。
- 《敞開的窗》改寫自 Saki〈The Open Window〉（1914）。
- 英文錄音用 [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)（Apache 2.0）合成。
- 水彩封面用 [p5.brush](https://github.com/acamposuribe/p5.brush)（MIT）上色。

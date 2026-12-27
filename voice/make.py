"""把一本書的英文念成 mp3，存到 audio/<id>/，再把檔名寫回書的 JSON。

  python voice/make.py open-window               用預設的聲音
  python voice/make.py open-window bm_george .8  換聲音、換語速（越小越慢）
  python voice/make.py clause-five               書裡有寫 cast 的，會變成廣播劇，一個角色一個聲音

英文改過就要重跑一次；npm run check 會抓出忘記重錄的頁。
聲音是 Kokoro-82M（Apache 2.0，免費，在自己電腦上跑，不用帳號）。第一次會下載約 330 MB 到 voice/model/。
需要 ffmpeg，以及 pip install kokoro-onnx numpy。聲音清單：https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md
"""
import json, re, subprocess, sys, urllib.request
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / "voice/model"
SOURCE = "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main/"


def fetch(name, path):
    file = MODEL / name
    if not file.exists():
        MODEL.mkdir(parents=True, exist_ok=True)
        print("下載", name)
        part = file.with_suffix(".part")
        urllib.request.urlretrieve(SOURCE + path, part)
        part.rename(file)
    return file


def plain(text):
    return re.sub(r"\[\[([^|\]]+)\|[^\]]+\]\]", r"\1", text)


def spoken(text):
    # 不改的話，Party A 後面有字時，A 會念成冠詞的「ㄜ」
    text = re.sub(r"\bParty A\b", "Party eigh", text)
    # 不改的話，$250 會念成 dollar two hundred fifty
    return re.sub(r"\$(\d[\d,]*\d|\d)", lambda m: m[1].replace(",", "") + " dollars", text)


QUOTE = re.compile(r"(“[^”]*”)")


def lines(page):
    """這一頁要念的句子：[(英文, 這句引號裡依序是誰在講)]。最後一頁有劇情的話，結尾金句也一起念。"""
    out = [(plain(s["en"]), s.get("who", [])) for s in page["segments"]]
    if page.get("type") == "end" and page.get("quote"):
        out.append((page["quote"], page.get("quoteWho", [])))
    return out


def parts(page):
    """把一頁拆成 [(角色, 要念的字, 念之前停幾秒)]。引號外面都是旁白。"""
    out = []
    for words, who in lines(page):
        who, first = list(who), True
        for bit in QUOTE.split(words):
            if not re.search(r"\w", bit):
                continue
            role = who.pop(0) if bit[0] == "“" and who else "narrator"
            out.append((role, bit.strip(" “”"), 0.6 if first else 0.35))
            first = False
    return out


def trim(sound, rate):
    """剪掉頭尾的空白和雜音，讓停頓長短由我們決定；頭尾淡入淡出，接起來才不會有喀一聲。"""
    step = rate // 100
    level = np.array([np.sqrt(np.mean(sound[i:i + step] ** 2)) for i in range(0, len(sound), step)])
    loud = np.flatnonzero(level > level.max() * 0.02)
    sound = sound[max(0, loud[0] - 4) * step:(loud[-1] + 9) * step].copy()
    fade = np.linspace(0, 1, rate // 50)
    sound[:len(fade)] *= fade
    sound[-len(fade):] *= fade[::-1]
    return sound / np.sqrt(np.mean(sound[np.abs(sound) > 0.01] ** 2)) * 0.1  # 每個人一樣大聲


def bend(sound, rate, pitch):
    """聲音變高（大於 1）或變低，速度不變。"""
    if pitch == 1:
        return sound
    done = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
         "-af", f"asetrate={round(rate * pitch)},aresample={rate},atempo={1 / pitch}", "-f", "f32le", "-"],
        input=sound.astype(np.float32).tobytes(), check=True, capture_output=True)
    return np.frombuffer(done.stdout, dtype=np.float32)


def main(book, voice="af_heart", speed=0.8):
    speed = float(speed)
    file = ROOT / f"books/{book}.json"
    data = json.loads(file.read_text("utf-8"))
    cast = data.get("cast", {})

    model = fetch("model.onnx", "onnx/model.onnx")
    styles = {v: np.fromfile(fetch(v + ".bin", f"voices/{v}.bin"), dtype=np.float32).reshape(-1, 1, 256)
              for v in {voice, *(c["voice"] for c in cast.values())}}
    voices = MODEL / "voices.npz"
    np.savez(voices, **styles)
    kokoro = Kokoro(str(model), str(voices))

    def read(words, v):
        return kokoro.create(spoken(words), voice=v, speed=speed, lang="en-gb" if v[0] == "b" else "en-us")

    def play(page):
        sounds = []
        for role, words, pause in parts(page):
            sound, rate = read(words, cast[role]["voice"])
            sound = bend(trim(sound, rate), rate, cast[role].get("pitch", 1))
            sounds += [np.zeros(int(rate * (pause if sounds else 0.1))), sound]
        return np.concatenate(sounds + [np.zeros(rate // 5)]), rate

    out = ROOT / "audio" / book
    out.mkdir(parents=True, exist_ok=True)
    said = {}
    for n, page in enumerate(data["pages"]):
        if not page.get("segments"):
            continue
        words = " ".join(w for w, _ in lines(page))
        # 只有一個聲音時整頁一次念完：一句一句分開念，短句的頭尾會冒出雜音。廣播劇只好分開，再用 trim 剪乾淨
        sound, rate = play(page) if cast else read(words, voice)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
             "-af", "loudnorm=I=-18:TP=-2", "-ar", "24000", "-b:a", "64k", str(out / f"{n}.mp3")],
            input=sound.astype(np.float32).tobytes(), check=True)
        page["audio"] = f"audio/{book}/{n}.mp3"
        said[page["audio"]] = words
        print(page["audio"])

    # 記下每個檔案念的是什麼，檢查時才知道英文改了沒重錄
    (out / "said.json").write_text(json.dumps({**({"cast": cast} if cast else {"voice": voice}), "speed": speed, "said": said}, ensure_ascii=False, indent=2) + "\n", "utf-8")
    text = json.dumps(data, ensure_ascii=False, indent=2)
    text = re.sub(r'\{\n\s+"zh": (".*"),\n\s+"en": (".*")\n\s+\}', r'{ "zh": \1, "en": \2 }', text)
    text = re.sub(r'\[\n\s+("[^\[\]]*?")\n\s+\]', lambda m: "[" + re.sub(r"\n\s+", " ", m[1]) + "]", text)
    file.write_text(text + "\n", "utf-8")


if __name__ == "__main__":
    main(*sys.argv[1:])

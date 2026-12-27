"""把一本書的英文念成 mp3，存到 audio/<id>/，再把檔名寫回書的 JSON。

  python voice/make.py open-window               用預設的聲音
  python voice/make.py open-window bm_george .8  換聲音、換語速（越小越慢）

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
    # 不改的話，$250 會念成 dollar two hundred fifty
    return re.sub(r"\$(\d[\d,]*\d|\d)", lambda m: m[1].replace(",", "") + " dollars", text)


def main(book, voice="af_heart", speed=0.8):
    speed = float(speed)
    model = fetch("model.onnx", "onnx/model.onnx")
    style = np.fromfile(fetch(voice + ".bin", f"voices/{voice}.bin"), dtype=np.float32).reshape(-1, 1, 256)
    voices = MODEL / "voices.npz"
    np.savez(voices, **{voice: style})
    kokoro = Kokoro(str(model), str(voices))

    file = ROOT / f"books/{book}.json"
    data = json.loads(file.read_text("utf-8"))
    out = ROOT / "audio" / book
    out.mkdir(parents=True, exist_ok=True)
    said = {}
    for n, page in enumerate(data["pages"]):
        if not page.get("segments"):
            continue
        # 整頁一次念完：一句一句分開念，短句的頭尾會冒出雜音
        words = " ".join(plain(s["en"]) for s in page["segments"])
        sound, rate = kokoro.create(spoken(words), voice=voice, speed=speed, lang="en-gb" if voice[0] == "b" else "en-us")
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
             "-af", "loudnorm=I=-18:TP=-2", "-ar", "24000", "-b:a", "64k", str(out / f"{n}.mp3")],
            input=sound.astype(np.float32).tobytes(), check=True)
        page["audio"] = f"audio/{book}/{n}.mp3"
        said[page["audio"]] = words
        print(page["audio"])

    # 記下每個檔案念的是什麼，檢查時才知道英文改了沒重錄
    (out / "said.json").write_text(json.dumps({"voice": voice, "speed": speed, "said": said}, ensure_ascii=False, indent=2) + "\n", "utf-8")
    text = json.dumps(data, ensure_ascii=False, indent=2)
    text = re.sub(r'\{\n\s+"zh": (".*"),\n\s+"en": (".*")\n\s+\}', r'{ "zh": \1, "en": \2 }', text)
    text = re.sub(r'\[\n\s+("[^\[\]]*?")\n\s+\]', lambda m: "[" + re.sub(r"\n\s+", " ", m[1]) + "]", text)
    file.write_text(text + "\n", "utf-8")


main(*sys.argv[1:])

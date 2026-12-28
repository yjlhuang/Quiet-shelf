"""把 AVG 試玩版的台詞念成 mp3，一句一個檔案，存到 audio/<id>-play/。

  python voice/play.py clause-five

腳本在 play/<id>.json，角色聲音沿用那本書 JSON 裡的 cast。英文改過就重跑，只會重錄有改的句子。
"""
import json, subprocess, sys

import numpy as np
from kokoro_onnx import Kokoro

from make import LEAD, MODEL, ROOT, after_lead, bend, fetch, plain, spoken, trim

SPEED = 0.8


def clips(play):
    """每個錄音檔：{檔名: (角色, 英文)}。選項由克萊兒念，反應由回話的人念，新條款由朱利安念。"""
    out, number = {}, {}
    lines = [line for scene in play["scenes"] for line in scene["lines"]]
    for line in lines:
        if "clause" in line:
            number[line["clause"]] = line["number"]["en"]
    for line in lines:
        if "choice" in line:
            for o in line["options"]:
                out[o["id"]] = ("claire", o["en"])
                out[o["id"] + "-reply"] = (o["reply"].get("who", "julian"), o["reply"]["en"])
                out[o["id"] + "-clause"] = ("julian", f"{number[line['choice']]}: {o['clause']['en']}")
        elif "clause" not in line:
            out[line["id"]] = (line.get("who", "narrator"), line["en"])
    return {k: (who, plain(en).strip("…")) for k, (who, en) in out.items()}


def main(name):
    play = json.loads((ROOT / f"play/{name}.json").read_text("utf-8"))
    cast = json.loads((ROOT / play["book"]).read_text("utf-8"))["cast"]
    out = ROOT / f"audio/{name}-play"
    out.mkdir(parents=True, exist_ok=True)
    note = out / "said.json"
    old = json.loads(note.read_text("utf-8")) if note.exists() else {}
    want = {k: [cast[who], en] for k, (who, en) in clips(play).items()}

    model = fetch("model.onnx", "onnx/model.onnx")
    styles = {v: np.fromfile(fetch(v + ".bin", f"voices/{v}.bin"), dtype=np.float32).reshape(-1, 1, 256)
              for v in {c["voice"] for c in cast.values()}}
    voices = MODEL / "voices.npz"
    np.savez(voices, **styles)
    kokoro = Kokoro(str(model), str(voices))

    for key, (role, en) in want.items():
        file = out / f"{key}.mp3"
        if old.get(key) == [role, en] and file.exists():
            continue
        v = role["voice"]
        short = len(en.split()) <= 5  # 太短的句子開頭會多一個含糊的音，先墊一個字再剪掉，見 make.py
        sound, rate = kokoro.create(LEAD * short + spoken(en), voice=v, speed=SPEED, lang="en-gb" if v[0] == "b" else "en-us")
        if short:
            sound = after_lead(sound, rate)
        sound = bend(trim(sound, rate), rate, role.get("pitch", 1))
        sound = np.concatenate([np.zeros(rate // 20), sound, np.zeros(rate // 5)])
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-",
             "-af", "loudnorm=I=-18:TP=-2", "-ar", "24000", "-b:a", "64k", str(file)],
            input=sound.astype(np.float32).tobytes(), check=True)
        print(file.relative_to(ROOT), en)
    for file in out.glob("*.mp3"):
        if file.stem not in want:
            file.unlink()
    note.write_text(json.dumps(want, ensure_ascii=False, indent=2) + "\n", "utf-8")


main(*sys.argv[1:])

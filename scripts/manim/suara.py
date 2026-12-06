"""Buat file suara narasi dengan Supertonic 3 (offline, bahasa Indonesia).

    <python dgn onnxruntime+soundfile> scripts/manim/suara.py <folder_keluar> [kunci ...]

Menulis <kunci>.wav dan dur.json (detik). Lokasi Supertonic: env SUPERTONIC_DIR
(folder berisi assets/onnx, assets/voice_styles dan py/helper.py).
"""

import json
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ST = Path(os.environ.get("SUPERTONIC_DIR", "~/Projects/personal_project/tafsir/tools/supertonic")).expanduser()
sys.path.insert(0, str(ST / "py"))
sys.path.insert(0, str(HERE))

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from helper import load_text_to_speech, load_voice_style  # noqa: E402

from narasi import KECEPATAN, NARASI, SUARA  # noqa: E402


def main() -> None:
    out = Path(sys.argv[1])
    only = set(sys.argv[2:])
    out.mkdir(parents=True, exist_ok=True)
    tts = load_text_to_speech(str(ST / "assets" / "onnx"), False)
    style = load_voice_style([str(ST / "assets" / "voice_styles" / f"{SUARA}.json")])
    dur_file = out / "dur.json"
    dur = json.loads(dur_file.read_text()) if dur_file.exists() else {}
    for key, teks in NARASI.items():
        if only and not any(key.startswith(p) for p in only):
            continue
        wav, d = tts(teks, "id", style, 10, KECEPATAN)
        sr = tts.sample_rate
        a = wav[0, : int(sr * d[0].item())]
        nz = np.where(np.abs(a) > np.abs(a).max() * 0.02)[0]
        if len(nz):  # buang hening di awal/akhir supaya sinkron dengan animasi
            a = a[max(0, nz[0] - int(0.03 * sr)) : nz[-1] + int(0.08 * sr)]
        sf.write(out / f"{key}.wav", a, sr)
        dur[key] = round(len(a) / sr, 3)
        print(f"{key:6} {dur[key]:5.2f}s  {teks}", flush=True)
    dur_file.write_text(json.dumps(dur, indent=1))


if __name__ == "__main__":
    main()

"""Render semua video konsep (dengan narasi) ke public/belajar-video/<kunci>.mp4 (720p30).

    python scripts/manim/render.py [kunci ...] [--tanpa-suara]

Narasi dibuat dulu oleh suara.py (Supertonic 3). Atur lewat env:
    TTS_PYTHON      python yang punya onnxruntime + soundfile (default: python ini)
    SUPERTONIC_DIR  folder repo Supertonic yang berisi assets/onnx
"""

import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = Path(__file__).with_name("konsep.py")
OUT = ROOT / "public" / "belajar-video"

# kunci video (VideoKonsep di src/lib/types/belajar.ts) -> nama scene
SCENES = {
    "kpk": "KPK",
    "fpb": "FPB",
    "luas-keliling": "LuasKeliling",
    "pangkat-2": "Pangkat2",
    "tangga-satuan": "TanggaSatuan",
    "nilai-tempat": "NilaiTempat",
    "suku-kata": "SukuKata",
    "proses-hujan": "ProsesHujan",
    "perubahan-wujud": "PerubahanWujud",
}


def main() -> None:
    args = sys.argv[1:]
    tanpa_suara = "--tanpa-suara" in args
    only = {a for a in args if not a.startswith("--")}
    OUT.mkdir(parents=True, exist_ok=True)
    media = Path(tempfile.mkdtemp(prefix="manim-"))
    env = dict(os.environ)
    if not tanpa_suara:
        vo = Path(tempfile.mkdtemp(prefix="narasi-"))
        tts_py = os.environ.get("TTS_PYTHON", sys.executable)
        subprocess.run([tts_py, str(SRC.with_name("suara.py")), str(vo)], check=True)
        env["VO_DIR"] = str(vo)
    for key, scene in SCENES.items():
        if only and key not in only:
            continue
        print(f"== {key} ({scene})", flush=True)
        subprocess.run(
            ["manim", "-qm", "--media_dir", str(media), str(SRC), scene],
            check=True,
            env=env,
        )
        video = next(media.rglob(f"{scene}.mp4"))
        shutil.copy(video, OUT / f"{key}.mp4")
    print(f"selesai -> {OUT}")


if __name__ == "__main__":
    main()

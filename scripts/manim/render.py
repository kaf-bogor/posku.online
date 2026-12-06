"""Render semua video konsep ke public/belajar-video/<kunci>.mp4 (720p30)."""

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
    only = set(sys.argv[1:])
    OUT.mkdir(parents=True, exist_ok=True)
    media = Path(tempfile.mkdtemp(prefix="manim-"))
    for key, scene in SCENES.items():
        if only and key not in only:
            continue
        print(f"== {key} ({scene})", flush=True)
        subprocess.run(
            ["manim", "-qm", "--media_dir", str(media), str(SRC), scene],
            check=True,
        )
        video = next(media.rglob(f"{scene}.mp4"))
        shutil.copy(video, OUT / f"{key}.mp4")
    print(f"selesai -> {OUT}")


if __name__ == "__main__":
    main()

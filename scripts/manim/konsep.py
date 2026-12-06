"""
Video penjelasan konsep untuk menu Belajar (Manim Community, tanpa LaTeX).

Render semua (720p30) ke public/belajar-video:
    python scripts/manim/render.py
Satu scene saja (pratinjau cepat):
    manim -ql scripts/manim/konsep.py KPK
"""

import json
import os
from contextlib import contextmanager
from pathlib import Path

from manim import *

# Narasi (voice over) dari scripts/manim/suara.py; tanpa VO_DIR video tetap jadi, tanpa suara.
VO_DIR = Path(os.environ["VO_DIR"]) if os.environ.get("VO_DIR") else None
VO_DUR = json.loads((VO_DIR / "dur.json").read_text()) if VO_DIR and (VO_DIR / "dur.json").exists() else {}

config.background_color = "#FFF8F0"
FONT = "Arial Rounded MT Bold"
INK = "#2D2A26"
ORANGE = "#ED8936"
GREEN_ = "#38A169"
BLUE_ = "#3182CE"
PURPLE_ = "#805AD5"
GOLD_ = "#D69E2E"
SOFT = "#EDE6DD"


def durasi(key, default):
    """Panjang narasi (detik), untuk menyesuaikan kecepatan animasi."""
    return VO_DUR.get(key, default)


@contextmanager
def suara(scene, key, jeda=0.3):
    """Putar narasi `key` bersamaan dengan animasi di dalam blok, lalu tunggu sampai narasinya selesai."""
    dur = VO_DUR.get(key)
    t0 = scene.renderer.time
    if dur is not None:
        scene.add_sound(str(VO_DIR / f"{key}.wav"))
    yield
    if dur is not None:
        sisa = dur + jeda - (scene.renderer.time - t0)
        if sisa > 0.05:
            scene.wait(sisa)


def T(text, size=36, color=INK, **kw):
    return Text(text, font=FONT, font_size=size, color=color, **kw)


def judul(scene, teks, sub=None):
    t = T(teks, 52, ORANGE)
    grp = VGroup(t)
    if sub:
        grp.add(T(sub, 28))
    grp.arrange(DOWN, buff=0.3)
    scene.play(Write(t), run_time=1)
    if sub:
        scene.play(FadeIn(grp[1], shift=UP * 0.2))
    scene.wait(1)
    scene.play(grp.animate.scale(0.55).to_edge(UP, buff=0.3))
    return grp


def kotak(teks, color=SOFT, w=1.0, size=30, txt=INK):
    box = RoundedRectangle(
        corner_radius=0.15, width=w, height=0.75, fill_color=color, fill_opacity=1, stroke_width=0
    )
    label = T(teks, size, txt)
    return VGroup(box, label)


def penutup(scene, teks):
    kartu = RoundedRectangle(
        corner_radius=0.25, width=12, height=1.3, fill_color="#FEFCBF", fill_opacity=1, stroke_width=0
    ).to_edge(DOWN, buff=0.4)
    t = T(teks, 30).move_to(kartu)
    if t.width > 11.4:
        t.scale_to_fit_width(11.4)
    scene.play(FadeIn(kartu), Write(t))
    scene.wait(3)


# ---------------------------------------------------------------- KPK
class KPK(Scene):
    def construct(self):
        with suara(self, "kpk-0"):
            judul(self, "Cara mencari KPK", "Kelipatan Persekutuan Terkecil dari 12 dan 18")
        a, b, kpk = 12, 18, 36
        rows = []
        for i, (n, col) in enumerate([(a, BLUE_), (b, PURPLE_)]):
            label = T(f"Kelipatan {n}", 30, col)
            vals = [n * k for k in range(1, 6)]
            chips = VGroup(*[kotak(str(v), w=1.2) for v in vals]).arrange(RIGHT, buff=0.25)
            row = VGroup(label, chips).arrange(RIGHT, buff=0.5)
            row.move_to(UP * (1.0 - i * 1.6))
            rows.append((label, chips, vals))
        for i, (label, chips, _) in enumerate(rows):
            key = f"kpk-{i + 1}"
            rt = max(0.3, (durasi(key, 3.3) - 1.8) / len(chips))
            with suara(self, key):
                self.play(FadeIn(label, shift=RIGHT * 0.2), run_time=1.5)
                for c in chips:
                    self.play(FadeIn(c, scale=0.6), run_time=rt)
        self.wait(0.5)
        sama = []
        for _, chips, vals in rows:
            for c, v in zip(chips, vals):
                if v % a == 0 and v % b == 0:
                    sama.append((c, v))
        t1 = T("Kelipatan yang sama: 36, 72, …", 30, GREEN_).next_to(rows[1][1], DOWN, buff=0.6)
        with suara(self, "kpk-3"):
            self.play(*[c[0].animate.set_fill(GREEN_, opacity=0.45) for c, _ in sama])
            self.play(Write(t1))
            self.wait(1)
        pertama = [c for c, v in sama if v == kpk]
        rings = VGroup(*[SurroundingRectangle(c, color=GOLD_, buff=0.08, corner_radius=0.15, stroke_width=6) for c in pertama])
        with suara(self, "kpk-4"):
            self.play(Create(rings), *[Indicate(c, color=GOLD_) for c in pertama])
        with suara(self, "kpk-5"):
            penutup(self, "Yang sama dan PALING KECIL adalah 36 → KPK 12 dan 18 = 36")


# ---------------------------------------------------------------- FPB
def faktor(n):
    return [d for d in range(1, n + 1) if n % d == 0]


class FPB(Scene):
    def construct(self):
        with suara(self, "fpb-0"):
            judul(self, "Cara mencari FPB", "Faktor Persekutuan Terbesar dari 12 dan 18")
        a, b = 12, 18
        rows = []
        for i, (n, col) in enumerate([(a, BLUE_), (b, PURPLE_)]):
            label = T(f"Faktor {n}", 30, col)
            vals = faktor(n)
            chips = VGroup(*[kotak(str(v), w=0.95) for v in vals]).arrange(RIGHT, buff=0.2)
            row = VGroup(label, chips).arrange(RIGHT, buff=0.5)
            row.move_to(UP * (1.0 - i * 1.6))
            rows.append((chips, vals))
            key = f"fpb-{i + 1}"
            rt = max(0.25, (durasi(key, 2.0) - 1.8) / len(chips))
            with suara(self, key):
                self.play(FadeIn(label, shift=RIGHT * 0.2), run_time=1.5)
                for c in chips:
                    self.play(FadeIn(c, scale=0.6), run_time=rt)
        tip = T("Faktor = bilangan yang membagi habis", 28).next_to(rows[1][0], DOWN, buff=0.6)
        with suara(self, "fpb-3"):
            self.play(FadeIn(tip))
            self.wait(1)
        common = set(faktor(a)) & set(faktor(b))
        anims = []
        for chips, vals in rows:
            for c, v in zip(chips, vals):
                if v in common:
                    anims.append(c[0].animate.set_fill(GREEN_, opacity=0.45))
        with suara(self, "fpb-4"):
            self.play(*anims)
            self.play(Transform(tip, T("Faktor yang sama: 1, 2, 3, 6", 30, GREEN_).move_to(tip)))
        best = [c for chips, vals in rows for c, v in zip(chips, vals) if v == 6]
        with suara(self, "fpb-5"):
            self.play(*[Create(SurroundingRectangle(c, color=GOLD_, buff=0.08, stroke_width=6)) for c in best])
        with suara(self, "fpb-6"):
            penutup(self, "Yang sama dan PALING BESAR adalah 6 → FPB 12 dan 18 = 6")


# ---------------------------------------------------------------- luas & keliling
class LuasKeliling(Scene):
    def construct(self):
        with suara(self, "lk-0"):
            judul(self, "Luas dan Keliling", "Persegi panjang 5 cm × 3 cm")
        p, l, s = 5, 3, 0.8
        grid = VGroup(
            *[
                Square(s, stroke_color="#A0AEC0", stroke_width=2, fill_color=GREEN_, fill_opacity=0)
                .move_to(RIGHT * (c - (p - 1) / 2) * s + DOWN * (r - (l - 1) / 2) * s)
                for r in range(l)
                for c in range(p)
            ]
        ).shift(LEFT * 2.5 + DOWN * 0.2)
        lp = T("5 cm", 26).next_to(grid, UP, buff=0.2)
        ll = T("3 cm", 26).next_to(grid, LEFT, buff=0.2)
        with suara(self, "lk-1"):
            self.play(Create(grid), run_time=1.2)
            self.play(FadeIn(lp), FadeIn(ll))

        info = VGroup().to_edge(RIGHT)
        t_luas = T("LUAS = isi bangun", 32, GREEN_).move_to(RIGHT * 3.3 + UP * 1.2)
        counter = T("0 kotak", 30).next_to(t_luas, DOWN, buff=0.4)
        with suara(self, "lk-2"):
            self.play(Write(t_luas))
            self.add(counter)
            for i, sq in enumerate(grid):
                new = T(f"{i + 1} kotak", 30).move_to(counter)
                self.play(sq.animate.set_fill(GREEN_, opacity=0.7), Transform(counter, new), run_time=0.18)
        rumus = T("5 × 3 = 15 cm²", 34, GREEN_).next_to(counter, DOWN, buff=0.4)
        with suara(self, "lk-3"):
            self.play(Write(rumus))
            self.wait(1.5)
        self.play(FadeOut(VGroup(t_luas, counter, rumus)), grid.animate.set_fill(opacity=0.12))

        t_kel = T("KELILING = tepi bangun", 32, "#E53E3E").move_to(RIGHT * 3.3 + UP * 1.2)
        border = Rectangle(width=p * s, height=l * s, color="#E53E3E", stroke_width=10).move_to(grid)
        dot = Dot(border.get_corner(UL), color="#E53E3E", radius=0.12)
        with suara(self, "lk-4"):
            self.play(Write(t_kel))
            self.add(dot)
            self.play(Create(border), MoveAlongPath(dot, border.copy()), run_time=3, rate_func=linear)
        rumus2 = T("5 + 3 + 5 + 3 = 16 cm", 32, "#E53E3E").next_to(t_kel, DOWN, buff=0.5)
        with suara(self, "lk-5"):
            self.play(Write(rumus2))
        with suara(self, "lk-6"):
            penutup(self, "Luas = p × l (cm²)   ·   Keliling = 2 × (p + l) (cm)")


# ---------------------------------------------------------------- pangkat 2
class Pangkat2(Scene):
    def construct(self):
        with suara(self, "p2-0"):
            judul(self, "Bilangan Pangkat 2", "n² artinya n × n")
        s = 0.42
        groups = VGroup()
        for n in range(1, 6):
            sq = VGroup(
                *[
                    Square(s, stroke_color=WHITE, stroke_width=2, fill_color=PURPLE_, fill_opacity=0.8)
                    .move_to(RIGHT * c * s + DOWN * r * s)
                    for r in range(n)
                    for c in range(n)
                ]
            )
            lab = T(f"{n}² = {n} × {n} = {n * n}", 22)
            groups.add(VGroup(sq, lab).arrange(DOWN, buff=0.25, aligned_edge=LEFT))
        groups.arrange(RIGHT, buff=0.45, aligned_edge=DOWN).scale_to_fit_width(12.5).shift(DOWN * 0.3)
        for n, g in enumerate(groups, start=1):
            with suara(self, f"p2-{n}"):
                self.play(LaggedStart(*[FadeIn(x, scale=0.5) for x in g[0]], lag_ratio=0.04), run_time=1)
                self.play(Write(g[1]), run_time=0.6)
        self.wait(0.5)
        with suara(self, "p2-6"):
            penutup(self, "Bilangan kuadrat membentuk persegi: 1, 4, 9, 16, 25, … ·  √25 = 5")


# ---------------------------------------------------------------- tangga satuan
class TanggaSatuan(Scene):
    def construct(self):
        with suara(self, "ts-0"):
            judul(self, "Tangga Satuan Panjang", "Turun dikali 10, naik dibagi 10")
        units = ["km", "hm", "dam", "m", "dm", "cm", "mm"]
        steps = VGroup()
        for i, u in enumerate(units):
            st = kotak(u, color="#BEE3F8", w=1.3, size=30)
            st.move_to(LEFT * 5 + RIGHT * i * 1.45 + UP * (1.9 - i * 0.5))
            steps.add(st)
        with suara(self, "ts-1"):
            self.play(
                LaggedStart(*[FadeIn(st, shift=DOWN * 0.3) for st in steps], lag_ratio=0.5),
                run_time=max(1.0, durasi("ts-1", 1.0) - 0.8),
            )
        ball = Dot(color=ORANGE, radius=0.18).next_to(steps[0], UP, buff=0.05)
        nilai = T("3 km", 34, ORANGE).to_edge(RIGHT, buff=1).shift(UP * 1.5)
        with suara(self, "ts-2"):
            self.play(FadeIn(ball), Write(nilai))
        v = 3
        for i in range(1, 4):
            v *= 10
            prev = steps[i - 1].get_center()
            lab = T("×10", 22, "#E53E3E").move_to(prev + RIGHT * 0.25 + DOWN * 0.68)
            with suara(self, f"ts-{i + 2}"):
                self.play(ball.animate.next_to(steps[i], UP, buff=0.05), FadeIn(lab), run_time=0.7)
                self.play(Transform(nilai, T(f"{v:,} {units[i]}".replace(",", "."), 34, ORANGE).move_to(nilai)), run_time=0.5)
        with suara(self, "ts-6"):
            self.play(steps[3][0].animate.set_fill(GOLD_))
            self.wait(0.5)
        contoh = T("Naik: 500 cm → 50 dm → 5 m (dibagi 10 tiap naik)", 26).shift(DOWN * 1.85)
        with suara(self, "ts-7"):
            self.play(Write(contoh))
        with suara(self, "ts-8"):
            penutup(self, "Turun 1 tangga ×10 · turun 3 tangga ×1.000 · naik 1 tangga :10")


# ---------------------------------------------------------------- nilai tempat
class NilaiTempat(Scene):
    def construct(self):
        with suara(self, "nt-0"):
            judul(self, "Nilai Tempat", "Satuan sampai jutaan")
        labels = ["Jutaan", "Ratusan\nribu", "Puluhan\nribu", "Ribuan", "Ratusan", "Puluhan", "Satuan"]
        colors = ["#D53F8C", PURPLE_, BLUE_, "#00B5D8", GREEN_, ORANGE, "#E53E3E"]
        digits = "3472150"
        boxes = VGroup(*[
            RoundedRectangle(corner_radius=0.12, width=1.5, height=1.1, stroke_color=col, stroke_width=4)
            for col in colors
        ]).arrange(RIGHT, buff=0.15).shift(UP * 0.2)
        cols = VGroup(*[
            VGroup(T(lab, 18, col, line_spacing=0.8).next_to(box, UP, buff=0.12), box)
            for lab, col, box in zip(labels, colors, boxes)
        ])
        with suara(self, "nt-1"):
            self.play(
                LaggedStart(*[FadeIn(c) for c in cols], lag_ratio=0.5),
                run_time=max(1.0, durasi("nt-1", 1.0) - 1.5),
            )
        big = T("3.472.150", 56).to_edge(DOWN, buff=2.2)
        ds = VGroup()
        with suara(self, "nt-2"):
            self.play(Write(big))
            for d, c, col in zip(digits, cols, colors):
                t = T(d, 48, col).move_to(big)
                ds.add(t)
                self.play(t.animate.move_to(c[1]), run_time=0.5)
            self.play(FadeOut(big))
        nilai = ["3.000.000", "400.000", "70.000", "2.000", "100", "50", "0"]
        vals = VGroup(*[T(v, 16, col).next_to(c[1], DOWN, buff=0.15) for v, c, col in zip(nilai, cols, colors)])
        with suara(self, "nt-3"):
            self.play(LaggedStart(*[FadeIn(v, shift=UP * 0.2) for v in vals], lag_ratio=0.15))
        t = T("Angka 7 di puluhan ribu bernilai 7 × 10.000 = 70.000", 28, BLUE_).next_to(vals, DOWN, buff=0.5)
        with suara(self, "nt-4"):
            self.play(Indicate(cols[2], color=BLUE_), Indicate(vals[2], color=BLUE_))
            self.play(Write(t))
        with suara(self, "nt-5"):
            penutup(self, "Tiap kolom ke kiri nilainya 10 kali lebih besar")


# ---------------------------------------------------------------- suku kata
class SukuKata(Scene):
    def construct(self):
        with suara(self, "sk-0"):
            judul(self, "Suku Kata", "Satu suku kata = satu tepukan")
        colors = ["#FBD38D", "#81E6D9", "#D6BCFA", "#FBB6CE"]

        def pecah(kata, suku, y, catatan, k_kata, k_suku, k_note):
            word = T(kata, 60).move_to(UP * y)
            chips = VGroup(
                *[kotak(s, color=colors[i % 4], w=max(1.1, 0.42 * len(s) + 0.6), size=44) for i, s in enumerate(suku)]
            ).arrange(RIGHT, buff=0.25).move_to(word)
            with suara(self, k_kata):
                self.play(Write(word))
                self.play(ReplacementTransform(word, chips))
            for i, c in enumerate(chips):
                clap = T(f"tepuk {i + 1}", 22, ORANGE).next_to(c, UP, buff=0.15)
                with suara(self, k_suku[i], jeda=0.15):
                    self.play(c.animate.shift(UP * 0.15), FadeIn(clap), run_time=0.35)
                    self.play(c.animate.shift(DOWN * 0.15), run_time=0.2)
            note = T(catatan, 26).next_to(chips, DOWN, buff=0.4)
            with suara(self, k_note):
                self.play(FadeIn(note))
            return VGroup(chips, note)

        pecah("matahari", ["ma", "ta", "ha", "ri"], 1.4, "4 suku kata · tiap suku punya satu vokal",
              "sk-1", ["sk-2a", "sk-2b", "sk-2c", "sk-2d"], "sk-3")
        self.wait(0.5)
        pecah("bangun", ["ba", "ngun"], -1.0, "ng dibaca satu bunyi → ba-ngun (2 suku kata)",
              "sk-4", ["sk-5a", "sk-5b"], "sk-6")
        self.wait(0.5)
        with suara(self, "sk-7"):
            penutup(self, "Ucapkan pelan sambil bertepuk · ng, ny, kh, sy = satu bunyi")


# ---------------------------------------------------------------- proses hujan
class ProsesHujan(Scene):
    def construct(self):
        with suara(self, "ph-0"):
            judul(self, "Proses Terjadinya Hujan")
        sea = Rectangle(width=6.6, height=1.1, fill_color=BLUE_, fill_opacity=1, stroke_width=0).move_to(LEFT * 3.8 + DOWN * 3.45)
        land = Rectangle(width=7.6, height=1.1, fill_color=GREEN_, fill_opacity=1, stroke_width=0).move_to(RIGHT * 3.3 + DOWN * 3.45)
        sun = Circle(0.6, fill_color="#F6E05E", fill_opacity=1, stroke_width=0).move_to(LEFT * 5.8 + UP * 2.1)
        self.play(FadeIn(sea), FadeIn(land), GrowFromCenter(sun))

        def langkah(no, teks, pos):
            t = T(f"{no}. {teks}", 26)
            box = RoundedRectangle(
                corner_radius=0.15, width=t.width + 0.5, height=t.height + 0.35,
                fill_color="#FEFCBF", fill_opacity=1, stroke_width=0,
            )
            lab = VGroup(box, t).move_to(pos)
            self.play(FadeIn(lab, scale=0.7))
            return lab

        steam = VGroup(*[
            Arrow(LEFT * x + DOWN * 2.8, LEFT * x + DOWN * 0.4, buff=0, color="#90CDF4", stroke_width=6)
            for x in [4.6, 3.6, 2.6]
        ])
        with suara(self, "ph-1"):
            self.play(LaggedStart(*[GrowArrow(a) for a in steam], lag_ratio=0.3), run_time=1.5)
            langkah(1, "Evaporasi: air menguap", LEFT * 3.6 + UP * 0.15)

        cloud = VGroup(
            Ellipse(2.6, 1.1, fill_color="#E2E8F0", fill_opacity=1, stroke_width=0),
            Ellipse(1.6, 0.9, fill_color="#E2E8F0", fill_opacity=1, stroke_width=0).shift(LEFT * 1 + DOWN * 0.15),
            Ellipse(1.6, 0.9, fill_color="#CBD5E0", fill_opacity=1, stroke_width=0).shift(RIGHT * 1 + DOWN * 0.15),
        ).move_to(UP * 1.6 + LEFT * 1.2)
        with suara(self, "ph-2"):
            self.play(FadeOut(steam), FadeIn(cloud, scale=0.4), run_time=1.2)
            langkah(2, "Kondensasi: jadi awan", UP * 2.65 + LEFT * 1.6)

        self.play(cloud.animate.move_to(UP * 1.6 + RIGHT * 3.6).set_color("#A0AEC0"), run_time=1.2)
        drops = VGroup(*[
            Line(UP * 0.2, DOWN * 0.2, color=BLUE_, stroke_width=6).move_to(cloud.get_bottom() + RIGHT * x + DOWN * 0.4)
            for x in [-1, -0.5, 0, 0.5, 1]
        ])
        with suara(self, "ph-3"):
            for _ in range(3):
                d = drops.copy()
                self.add(d)
                self.play(d.animate.shift(DOWN * 3.4).set_opacity(0.2), run_time=0.7, rate_func=linear)
                self.remove(d)
            self.add(drops)
            langkah(3, "Presipitasi: turun hujan", RIGHT * 3.6 + DOWN * 0.45)
        arrow = Arrow(RIGHT * 3.6 + DOWN * 2.95, RIGHT * 3.6 + DOWN * 3.95, buff=0, color="#975A16", stroke_width=6)
        with suara(self, "ph-4"):
            self.play(GrowArrow(arrow))
            langkah(4, "Infiltrasi: meresap ke tanah", RIGHT * 3.4 + DOWN * 2.0)
        with suara(self, "ph-5"):
            self.wait(2)


# ---------------------------------------------------------------- perubahan wujud
class PerubahanWujud(Scene):
    def construct(self):
        with suara(self, "pw-0"):
            judul(self, "Perubahan Wujud Benda")
        pos = {"Padat": LEFT * 4 + DOWN * 1.15, "Cair": RIGHT * 4 + DOWN * 1.15, "Gas": UP * 2.0}
        cols = {"Padat": "#90CDF4", "Cair": BLUE_, "Gas": "#CBD5E0"}
        nodes = {}
        for k, p in pos.items():
            c = Circle(0.65, fill_color=cols[k], fill_opacity=1, stroke_width=0).move_to(p)
            t = T(k, 30).move_to(c)
            nodes[k] = VGroup(c, t)
        with suara(self, "pw-0b"):
            self.play(*[GrowFromCenter(n) for n in nodes.values()])

        def panah(a, b, nama, contoh, sisi, key):
            pa, pb = pos[a], pos[b]
            d = (pb - pa) / np.linalg.norm(pb - pa)
            n = np.array([-d[1], d[0], 0]) * sisi
            arr = Arrow(pa + d * 0.8 + n * 0.2, pb - d * 0.8 + n * 0.2, buff=0, color=ORANGE, stroke_width=6)
            ang = np.arctan2(d[1], d[0])
            if ang > PI / 2:
                ang -= PI
            elif ang < -PI / 2:
                ang += PI
            lab = T(nama, 22, ORANGE).rotate(ang).move_to((pa + pb) / 2 + n * 0.55)
            ex = T(contoh, 26).to_edge(DOWN, buff=0.25)
            with suara(self, key):
                self.play(GrowArrow(arr), Write(lab), run_time=0.8)
                self.play(FadeIn(ex), run_time=0.4)
                self.wait(1.2)
            self.play(FadeOut(ex), arr.animate.set_color("#A0AEC0"), lab.animate.set_color("#718096"), run_time=0.4)

        panah("Padat", "Cair", "mencair", "Es batu → air", 1, "pw-1")
        panah("Cair", "Padat", "membeku", "Air di freezer → es", 1, "pw-2")
        panah("Cair", "Gas", "menguap", "Air mendidih → uap", 1, "pw-3")
        panah("Gas", "Cair", "mengembun", "Embun di gelas es", 1, "pw-4")
        panah("Padat", "Gas", "menyublim", "Kapur barus habis", -1, "pw-5")
        panah("Gas", "Padat", "mengkristal", "Salju terbentuk", -1, "pw-6")
        with suara(self, "pw-7"):
            penutup(self, "Dipanaskan: mencair, menguap, menyublim · Didinginkan: membeku, mengembun, mengkristal")

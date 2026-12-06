/**
 * Keyframes CSS polos (bukan emotion) agar bisa dipakai juga di elemen SVG
 * lewat atribut style. Disisipkan sekali oleh SoalVisual.
 */
export const KEYFRAMES_CSS = `
@keyframes sv-muncul { from { opacity: 0; transform: translateY(6px) scale(0.92); } to { opacity: 1; transform: none; } }
@keyframes sv-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes sv-gambar { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes sv-tumbuh { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes sv-jatuh { 0% { transform: translateY(-8px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(22px); opacity: 0; } }
@keyframes sv-naik { 0% { transform: translateY(10px); opacity: 0; } 40% { opacity: 0.9; } 100% { transform: translateY(-26px); opacity: 0; } }
@keyframes sv-denyut { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
@keyframes sv-alir { to { stroke-dashoffset: -16; } }
.sv-root svg * { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: reduce) {
  .sv-root * { animation: none !important; opacity: 1 !important; }
}
`;

/** Animasi muncul bertahap: elemen ke-i tampil setelah i × step ms. */
export function anim(i: number, step = 90, dur = 320): string {
  return `sv-muncul ${dur}ms ease ${Math.round(i * step)}ms both`;
}

export function fade(delayMs: number, dur = 400): string {
  return `sv-fade ${dur}ms ease ${Math.round(delayMs)}ms both`;
}

/** Garis tergambar (butuh pathLength=1 + strokeDasharray=1). */
export function gambar(delayMs: number, dur = 900): string {
  return `sv-gambar ${dur}ms ease ${Math.round(delayMs)}ms both`;
}

/** Warna token Chakra sebagai nilai CSS (untuk fill/stroke SVG). */
export function cv(token: string): string {
  return `var(--chakra-colors-${token.replace('.', '-')})`;
}

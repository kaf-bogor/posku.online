/** Kata/nama: huruf Latin (termasuk aksen), angka, apostrof, dan tanda hubung. */
const WORD_PATTERN = /[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9'’-]*/g;

/** Sensor nama: tampilkan 2 huruf awal tiap kata, mis. "Rifki Fauzi" -> "Ri... Fa...". */
export const censorName = (value: string) =>
  value.replace(
    WORD_PATTERN,
    (word) => `${Array.from(word).slice(0, 2).join('')}...`
  );

/** Sensor nilai pada baris berlabel, mis. "Ketua : Nama" -> "Ketua : Na...". */
export const censorLine = (text: string) => {
  const idx = text.indexOf(':');
  if (idx === -1) return censorName(text);
  return text.slice(0, idx + 1) + censorName(text.slice(idx + 1));
};
